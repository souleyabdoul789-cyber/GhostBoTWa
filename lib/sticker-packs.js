/** !pack : un pack de stickers à partir de photos et de vidéos (4 à 31), gardé pour être renvoyé ou complété. */
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import zlib from 'zlib';
import { execFile } from 'child_process';
import webp from 'node-webpmux';
import { downloadMediaMessage, getMediaKeys, MEDIA_PATH_MAP, MEDIA_HKDF_KEY_MAPPING, generateMessageIDV2 } from '@whiskeysockets/baileys';
import store from './lightweight_store.js';

export const MIN = 4, MAX = 31, MAX_PACKS = 5;
const TTL = 10 * 60000, sessions = new Map();
const keyOf = (sock, chatId, sender) => `${sock.tenantId || 'main'}|${chatId}|${sender}`;
const ownerOf = sender => 'packs:' + String(sender).split(':')[0].split('@')[0];
const ours = new Set();       // nos propres réponses ne doivent jamais compter comme une réponse de la personne
const say = async (sock, chatId, text, quoted) => { const r = await sock.sendMessage(chatId, { text }, quoted ? { quoted } : {}); if (r?.key?.id) { ours.add(r.key.id); if (ours.size > 500) ours.clear(); } return r; };
export const media = { download: downloadMediaMessage };
export const listPacks = async sender => (await store.getSetting(ownerOf(sender), 'index')) || [];

// ---------- conversion ----------
const ffmpeg = args => new Promise((ok, ko) => execFile('ffmpeg', ['-v', 'error', '-y', ...args], { timeout: 60000 }, e => e ? ko(e) : ok()));
const FIT = 'scale=512:512:force_original_aspect_ratio=decrease,format=rgba,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000';
async function toSticker(buffer, video) {
    const dir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'pk-')), input = path.join(dir, 'in'), out = path.join(dir, 'out.webp');
    try {
        await fs.promises.writeFile(input, buffer);
        for (const q of video ? [50, 30, 15] : [80, 50, 25]) {
            await ffmpeg(video ? ['-t', '6', '-i', input, '-vf', `fps=10,${FIT}`, '-c:v', 'libwebp', '-q:v', String(q), '-loop', '0', '-an', '-vsync', '0', out]
                : ['-i', input, '-vf', FIT, '-c:v', 'libwebp', '-q:v', String(q), '-frames:v', '1', out]);
            if ((await fs.promises.stat(out)).size <= (video ? 500000 : 100000)) break;
        }
        return await fs.promises.readFile(out);
    } finally { await fs.promises.rm(dir, { recursive: true, force: true }); }
}
async function tag(buffer, packId, name, author) {
    const img = new webp.Image(); await img.load(buffer);
    const json = Buffer.from(JSON.stringify({ 'sticker-pack-id': packId, 'sticker-pack-name': name, 'sticker-pack-publisher': author, emojis: ['👻'] }));
    const head = Buffer.from([0x49, 0x49, 0x2A, 0, 8, 0, 0, 0, 1, 0, 0x41, 0x57, 7, 0, 0, 0, 0, 0, 0x16, 0, 0, 0]);
    head.writeUInt32LE(json.length, 14); img.exif = Buffer.concat([head, json]);
    return img.save(null);
}

// ---------- pack WhatsApp natif ----------
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = b => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function zip(files) {                       // archive sans compression (les WebP le sont déjà)
    const parts = [], central = []; let offset = 0;
    for (const [name, data] of files) {
        const n = Buffer.from(name), h = Buffer.alloc(30), c = Buffer.alloc(46), crc = crc32(data);
        h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt32LE(crc, 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(n.length, 26);
        c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(data.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(offset, 42);
        parts.push(h, n, data); central.push(c, n); offset += 30 + n.length + data.length;
    }
    const dir = Buffer.concat(central), end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(offset, 16);
    return Buffer.concat([...parts, dir, end]);
}
const sha = b => crypto.createHash('sha256').update(b).digest();
async function upload(sock, data, type, mediaKey) {
    const { cipherKey, iv, macKey } = await getMediaKeys(mediaKey, type);
    const c = crypto.createCipheriv('aes-256-cbc', cipherKey, iv), body = Buffer.concat([c.update(data), c.final()]);
    const enc = Buffer.concat([body, crypto.createHmac('sha256', macKey).update(iv).update(body).digest().subarray(0, 10)]);
    const file = path.join(os.tmpdir(), `pk-${crypto.randomUUID()}`);
    try {
        await fs.promises.writeFile(file, enc);
        const { directPath } = await sock.waUploadToServer(file, { mediaType: type, fileEncSha256B64: sha(enc).toString('base64') });
        return { directPath, fileEncSha256: sha(enc), fileSha256: sha(data) };
    } finally { await fs.promises.rm(file, { force: true }); }
}
async function sendNative(sock, chatId, pack, stickers) {
    Object.assign(MEDIA_PATH_MAP, { 'sticker-pack': '/mms/sticker-pack', 'thumbnail-sticker-pack': '/mms/thumbnail-sticker-pack' });
    Object.assign(MEDIA_HKDF_KEY_MAPPING, { 'sticker-pack': 'Sticker Pack', 'thumbnail-sticker-pack': 'Sticker Pack Thumbnail' });
    const names = stickers.map(s => `${sha(s).toString('base64url')}.webp`), tray = `${pack.id}.webp`;
    const data = zip([...new Map([...names.map((n, i) => [n, stickers[i]]), [tray, stickers[0]]])]);
    const png = path.join(os.tmpdir(), `${pack.id}.webp`), jpg = png + '.jpg';
    await fs.promises.writeFile(png, stickers[0]);
    let thumb;
    try { await ffmpeg(['-i', png, '-frames:v', '1', '-vf', 'scale=252:252', jpg]); thumb = await fs.promises.readFile(jpg); }
    finally { await fs.promises.rm(png, { force: true }); await fs.promises.rm(jpg, { force: true }); }
    const mediaKey = crypto.randomBytes(32);
    const main = await upload(sock, data, 'sticker-pack', mediaKey), small = await upload(sock, thumb, 'thumbnail-sticker-pack', mediaKey);
    await sock.relayMessage(chatId, { stickerPackMessage: {
        stickerPackId: pack.id, name: pack.name, publisher: pack.author, packDescription: pack.name,
        stickers: names.map((fileName, i) => ({ fileName, isAnimated: stickers[i].includes('ANIM'), emojis: ['👻'], mimetype: 'image/webp' })),
        fileLength: data.length, ...main, mediaKey, mediaKeyTimestamp: Math.floor(Date.now() / 1000), trayIconFileName: tray,
        thumbnailDirectPath: small.directPath, thumbnailSha256: small.fileSha256, thumbnailEncSha256: small.fileEncSha256, thumbnailHeight: 252, thumbnailWidth: 252,
        imageDataHash: sha(thumb).toString('base64'), stickerPackSize: data.length, stickerPackOrigin: 2
    } }, { messageId: generateMessageIDV2(sock.user?.id) });
}
export async function sendPack(sock, chatId, sender, number) {
    const entry = (await listPacks(sender))[number - 1];
    if (!entry) return say(sock, chatId, 'Ce pack n’existe pas. Voir : !pack liste');
    const saved = await store.getSetting(ownerOf(sender), entry.id);
    if (!saved) return say(sock, chatId, 'Ce pack est introuvable.');
    const stickers = saved.files.map(f => Buffer.from(f, 'base64'));
    try { await sendNative(sock, chatId, entry, stickers); }
    catch (e) {
        console.warn('[Pack] envoi groupé impossible :', e.message);
        await say(sock, chatId, `Envoi groupé impossible, voici les stickers de « ${entry.name} » un par un.`);
        for (const sticker of stickers) { await sock.sendMessage(chatId, { sticker }); await new Promise(r => setTimeout(r, 1200)); }
    }
}
export async function deletePack(sender, number) {
    const index = await listPacks(sender), [gone] = index.splice(number - 1, 1);
    if (!gone) return false;
    await store.saveSetting(ownerOf(sender), gone.id, null);
    await store.saveSetting(ownerOf(sender), 'index', index);
    return gone.name;
}

// ---------- dialogue ----------
export async function startPack(sock, message, chatId, sender) {
    sessions.set(keyOf(sock, chatId, sender), { step: 'media', items: [], at: Date.now(), tail: Promise.resolve() });
    return say(sock, chatId, `*Nouveau pack*\nEnvoie tes photos et vidéos (de ${MIN} à ${MAX}), en une ou plusieurs fois.\nQuand c’est fait, écris *fin*. Pour arrêter : *annuler*.`, message);
}
export const cancelPack = (sock, chatId, sender) => sessions.delete(keyOf(sock, chatId, sender));

async function finish(sock, chatId, sender, s) {
    const index = await listPacks(sender);
    const old = s.target ? index.find(p => p.id === s.target) : null;
    const pack = old || { id: crypto.randomUUID(), name: s.name, author: s.author, count: 0 };
    const previous = old ? (await store.getSetting(ownerOf(sender), old.id))?.files || [] : [];
    const files = [...previous];
    for (const raw of s.items.slice(0, MAX - previous.length)) files.push((await tag(raw, pack.id, pack.name, pack.author)).toString('base64'));
    pack.count = files.length;
    await store.saveSetting(ownerOf(sender), pack.id, { files });
    if (!old) index.push(pack);
    await store.saveSetting(ownerOf(sender), 'index', index);
    await sendPack(sock, chatId, sender, index.indexOf(pack) + 1);
    return say(sock, chatId, `Pack « ${pack.name} » prêt : ${pack.count} stickers. Pour le revoir : !pack liste`);
}

/** Renvoie true si le message appartient à un pack en cours (il n'ira pas plus loin). */
export async function handlePackStep(sock, message, chatId, sender) {
    const key = keyOf(sock, chatId, sender), s = sessions.get(key);
    if (!s || ours.has(message.key.id)) return false;
    if (Date.now() - s.at > TTL) { sessions.delete(key); return false; }
    let m = message.message;
    m = m?.ephemeralMessage?.message || m?.viewOnceMessageV2?.message || m?.documentWithCaptionMessage?.message || m;
    const doc = m?.documentMessage, video = Boolean(m?.videoMessage || doc?.mimetype?.startsWith('video/'));
    const isMedia = Boolean(m?.imageMessage || video || doc?.mimetype?.startsWith('image/'));
    const text = (m?.conversation || m?.extendedTextMessage?.text || '').trim();
    if (isMedia && s.step === 'media') {
        s.at = Date.now();
        s.tail = s.tail.then(async () => {          // un média après l'autre : ménage la mémoire du serveur
            if (s.items.length >= MAX) return;
            const size = Number((m.videoMessage || m.imageMessage || doc)?.fileLength || 0);
            if (size > 16e6) throw new Error('trop lourd');
            const buffer = await media.download({ ...message, message: m }, 'buffer', {}, { reuploadRequest: sock.updateMediaMessage });
            s.items.push(await toSticker(buffer, video));
            if (s.items.length === MAX) await say(sock, chatId, `${MAX} stickers, c’est le maximum. Écris *fin*.`);
        }).catch(() => say(sock, chatId, 'Un média n’a pas pu être converti (trop lourd ou format illisible).'));
        return true;
    }
    const low = text.toLowerCase();
    if (!text || (/^[!./#]/.test(text))) return false;          // les commandes restent disponibles
    s.at = Date.now();
    if (low === 'annuler') { sessions.delete(key); await say(sock, chatId, 'Pack annulé.'); return true; }
    if (s.step === 'media') {
        if (!['fin', 'fini', 'ok'].includes(low)) return false;    // le reste de la conversation passe normalement
        await s.tail;
        const index = await listPacks(sender);
        const room = index.some(p => p.count + s.items.length <= MAX);
        if (s.items.length < 1 || (s.items.length < MIN && !room)) { await say(sock, chatId, `Il faut au moins ${MIN} médias (${s.items.length} reçu(s)). Envoie-en encore, puis *fin*.`); return true; }
        if (index.length) {
            s.step = 'choix';
            await say(sock, chatId, `${s.items.length} sticker(s) prêts.\n*0* : créer un nouveau pack\n${index.map((p, i) => `*${i + 1}* : ajouter à « ${p.name} » (${p.count}/${MAX})`).join('\n')}`);
        } else { s.step = 'nom'; await say(sock, chatId, 'Quel nom veux-tu donner au pack ?'); }
        return true;
    }
    if (s.step === 'choix') {
        const index = await listPacks(sender), n = Number(low);
        if (n === 0) {
            if (s.items.length < MIN) await say(sock, chatId, `Un nouveau pack demande au moins ${MIN} médias. Choisis un pack existant ou écris *annuler*.`);
            else if (index.length >= MAX_PACKS) await say(sock, chatId, `Tu as déjà ${MAX_PACKS} packs. Ajoute à un pack existant, ou annule puis : !pack supprimer <numéro>`);
            else { s.step = 'nom'; await say(sock, chatId, 'Quel nom veux-tu donner au pack ?'); }
            return true;
        }
        const target = index[n - 1];
        if (!target || target.count + s.items.length > MAX) { await say(sock, chatId, `Réponds 0 ou le numéro d’un pack avec assez de place (${MAX} maximum).`); return true; }
        s.target = target.id;
    } else if (s.step === 'nom') { s.name = text.slice(0, 40); s.step = 'auteur'; await say(sock, chatId, 'Nom de l’auteur ?'); return true; }
    else s.author = text.slice(0, 40);
    sessions.delete(key);
    await say(sock, chatId, 'Je prépare ton pack…');
    await finish(sock, chatId, sender, s).catch(e => { console.error('[Pack]', e.message); return say(sock, chatId, 'La création du pack a échoué. Réessaie avec !pack.'); });
    return true;
}
