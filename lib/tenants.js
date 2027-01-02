/** Mode public : une session WhatsApp indépendante par numéro, liée depuis une page web. */
import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, makeCacheableSignalKeyStore, Browsers } from '@whiskeysockets/baileys';
import NodeCache from 'node-cache';
import pino from 'pino';
import QRCode from 'qrcode';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import store from './lightweight_store.js';
import * as cluster from './cluster.js';
import { refreshPersisted } from './ghost-persist.js';
import { isOn } from './ghost-switch.js';
import { hasActiveQuiz } from './quiz-engine.js';
import { sendWelcome } from './ghost-welcome.js';
import { isPremiumNumber } from './premium.js';
import { attachSocketGuards } from './socket-guards.js';
import { noteClose } from './ghost-health.js';

const ROOT = path.join(process.cwd(), 'session', 'tenants');
const MAX = Number(process.env.MAX_TENANTS || 200);
const MEM_LIMIT = Number(process.env.MEM_LIMIT_MB || 512) * 1024 * 1024;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const hasRoom = () => tenants.size < MAX && process.memoryUsage().rss < MEM_LIMIT * 0.85;
const bootAt = Date.now();
const hasRoomFor = id => [...tenants].filter(([k, t]) => k !== id && !t.restoring).length < MAX;
let restoreDone = false;
const tenants = new Map();   // id -> { number, secretHash, sock, status, code, timer }
const hits = new Map();

const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
export const tenantId = number => sha(`ghost:${number}`).slice(0, 12);

// Commandes qui touchent le serveur ou des réglages partagés : jamais pour un utilisateur public.
const DENY = new Set(['addplugin', 'delplugin', 'getfile', 'inspect', 'update', 'reload', 'gitpull', 'manage', 'sudo', 'rentbot', 'listrent', 'stoprent',
    'clearsession', 'cleartmp', 'sysinfo', 'speedtest', 'crun', 'fetch', 'getpage', 'gitclone', 'gitclone2', 'perf', 'maintenance', 'pair', 'mode', 'settings', 'chatbot', 'ghosthistory', 'script', 'gitinfo']);
const ALLOW_OWNER = new Set(['setpp', 'setbio', 'privacy', 'pinchat', 'archivechat', 'clearchat', 'star', 'stealth']);

export function tenantBlocks(sock, plugin) {
    if (!sock?.tenantId || sock.tenantIsOwner) return false;
    const name = String(plugin?.command || '').toLowerCase();
    if (DENY.has(name)) return true;
    return Boolean((plugin?.ownerOnly || plugin?.strictOwnerOnly) && !ALLOW_OWNER.has(name));
}

// ---------- persistance (la session survit aux redémarrages si une base est configurée) ----------
const dirOf = id => path.join(ROOT, id);
const fingerprint = id => { try { return fs.readdirSync(dirOf(id)).map(f => { const s = fs.statSync(path.join(dirOf(id), f)); return `${f}${s.size}${s.mtimeMs}`; }).join('|'); } catch { return ''; } };

const backupTimers = new Map();
function scheduleBackup(id, ms = 20000) {
    if (backupTimers.has(id)) return;
    backupTimers.set(id, setTimeout(() => { backupTimers.delete(id); backup(id).catch(() => {}); }, ms));
}

const hash = data => crypto.createHash('sha1').update(data).digest('hex');
const running = new Map();
async function writeFiles(id, entries) {
    if (cluster.clustered) return cluster.saveFiles(id, entries);
    for (const [f, data] of entries) await store.saveSetting('tfile:' + id, f, data);
}
// Une seule sauvegarde à la fois par session.
function backup(id) {
    const next = (running.get(id) || Promise.resolve()).catch(() => {}).then(() => doBackup(id));
    running.set(id, next);
    return next;
}

// N'envoie à la base que les fichiers dont le contenu a changé (un enregistrement par fichier).
async function doBackup(id) {
    const t = tenants.get(id);
    if (!t || t.restoring) return;      // jamais de sauvegarde d'une session à moitié restaurée
    const fp = fingerprint(id);
    if (!fp || fp === t.fp) return;
    t.sent ||= new Map();
    const names = fs.readdirSync(dirOf(id));
    const changed = [];
    for (const f of names) {
        let buf;
        try { buf = fs.readFileSync(path.join(dirOf(id), f)); } catch { continue; }
        const h = hash(buf);
        if (t.sent.get(f) !== h) changed.push([f, buf.toString('base64'), h]);
    }
    await writeFiles(id, changed);
    for (const [f, , h] of changed) t.sent.set(f, h);
    if (!tenants.has(id)) return;       // déconnecté pendant l'envoi : ne pas recréer la session
    const list = JSON.stringify([...names].sort());
    if (list !== t.list) {
        await store.saveSetting('tenants', id, { number: t.number, secretHash: t.secretHash, names, at: Date.now() });
        const gone = [...t.sent.keys()].filter(f => !names.includes(f));
        await writeFiles(id, gone.map(f => [f, null]));
        gone.forEach(f => t.sent.delete(f));
        const index = (await store.getSetting('tenants', 'index')) || { ids: [] };
        if (!index.ids.includes(id)) await store.saveSetting('tenants', 'index', { ids: [...index.ids, id] });
        t.list = list;
    }
    t.fp = fp;                    // marqué comme sauvegardé seulement si la base a répondu : sinon on réessaiera
}

/** À l'arrêt du service : sauvegarde immédiate de toutes les sessions et fermeture propre. */
export async function flushTenants() {
    await Promise.all([...tenants.keys()].map(id => { const t = tenants.get(id); if (t) t.fp = ''; return backup(id).catch(e => console.warn('[Tenant] sauvegarde finale :', e.message)); }));
    for (const t of tenants.values()) { try { t.sock?.end?.(undefined); } catch { /* déjà fermée */ } }
}

async function forget(id) {
    const t = tenants.get(id);
    clearInterval(t?.timer);
    try { t?.sock?.end?.(undefined); } catch { /* déjà fermé */ }
    tenants.delete(id);
    await running.get(id)?.catch(() => {});
    const saved = await store.getSetting('tenants', id).catch(() => null);
    const names = new Set([...(saved?.names || []), ...(t?.sent?.keys() || [])]);
    fs.rmSync(dirOf(id), { recursive: true, force: true });
    await cluster.release(id)?.catch(() => {});
    await writeFiles(id, [...names].map(f => [f, null])).catch(() => {});
    await store.saveSetting('tenants', id, null).catch(() => {});
    const index = (await store.getSetting('tenants', 'index').catch(() => null)) || { ids: [] };
    await store.saveSetting('tenants', 'index', { ids: index.ids.filter(x => x !== id) }).catch(() => {});
}

// ---------- cycle de vie d'une session ----------
async function boot(id, number, secretHash, mode) {
    fs.mkdirSync(dirOf(id), { recursive: true });
    const { state, saveCreds } = await useMultiFileAuthState(dirOf(id));
    const version = await Promise.race([fetchLatestBaileysVersion().then(v => v.version), sleep(8000).then(() => undefined)]).catch(() => undefined);
    const sock = makeWASocket({
        ...(version ? { version } : {}), logger: pino({ level: 'silent' }), printQRInTerminal: false, browser: Browsers.macOS('Chrome'),
        auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'fatal' })) },
        markOnlineOnConnect: false, syncFullHistory: false, shouldSyncHistoryMessage: () => false, generateHighQualityLinkPreview: false, msgRetryCounterCache: new NodeCache({ stdTTL: 600, maxKeys: 2000 }), connectTimeoutMs: 120000, defaultQueryTimeoutMs: 0, keepAliveIntervalMs: 30000
    });
    attachSocketGuards(sock, number, isPremiumNumber);
    sock.tenantId = id;
    const owner = String(process.env.OWNER_NUMBER || '').replace(/\D/g, '');
    sock.tenantIsOwner = Boolean(owner) && owner === String(number);
    const old = tenants.get(id);
    clearInterval(old?.timer);
    let closed = false;
    const t = { number, secretHash, sock, mode: mode || old?.mode || null, status: 'starting', code: '', qr: '', fp: old?.fp || '', sent: old?.sent || new Map(), list: old?.list || '', tries: old?.tries || 0, logouts: old?.logouts || 0, createdAt: old?.createdAt || Date.now() };
    tenants.set(id, t);
    t.timer = setInterval(() => scheduleBackup(id, 1000), 300000);

    sock.ev.on('creds.update', async () => { await saveCreds(); scheduleBackup(id); });
    sock.ev.on('connection.update', async ({ connection, lastDisconnect }) => {
        if (connection === 'open') {
            t.status = 'connected'; t.code = ''; t.qr = ''; t.tries = 0; t.logouts = 0;
            const mark = path.join(dirOf(id), 'welcomed');
            if (!fs.existsSync(mark)) sendWelcome(sock).then(ok => { if (ok) fs.writeFileSync(mark, '1'); });
            console.log(`[Tenant] session connectée (${number.slice(0, 3)}…${number.slice(-2)})`);
            scheduleBackup(id, 5000);
        }
        if (connection !== 'close') return;
        closed = true;
        if (tenants.get(id) !== t) return;       // session remplacée ou partie sur un autre serveur
        const reason = lastDisconnect?.error?.output?.statusCode;
        console.log(`[Tenant] session ${number.slice(0, 3)}…${number.slice(-2)} fermée (code ${reason ?? 'inconnu'}, ${lastDisconnect?.error?.message || ''})`);
        noteClose(reason);
        if (reason === DisconnectReason.loggedOut) {
            // 401 : WhatsApp refuse la session. Souvent passager (conflit avec une autre instance, coupure) : on réessaie avant de rien supprimer.
            t.logouts = (t.logouts || 0) + 1;
            if (t.logouts >= 3 || !sock.authState.creds.registered) return forget(id);
            t.status = 'reconnecting';
            setTimeout(() => tenants.get(id) === t && boot(id, number, secretHash, t.mode).catch(e => console.error('[Tenant]', e.message)), 45000 * t.logouts);
            return;
        }
        if (!sock.authState.creds.registered && Date.now() - t.createdAt > 600000) return forget(id);
        t.status = 'reconnecting';
        t.tries++;
        const wait = reason === DisconnectReason.connectionReplaced ? 60000 : Math.min(60000, 3000 * t.tries);
        setTimeout(() => tenants.get(id) === t && boot(id, number, secretHash, t.mode).catch(e => console.error('[Tenant]', e.message)), wait);
    });
    const { handleMessages } = await import('./messageHandler.js');
    sock.ev.on('messages.upsert', async update => {
        // Par défaut Ghost est éteint pour les autres : il n'agit que sur les messages du propriétaire du compte,
        // ou dans les discussions où il a écrit !G on.
        const messages = (update.messages || []).filter(m => m.key?.fromMe || isOn(m.key?.remoteJid, id) || hasActiveQuiz(m.key?.remoteJid));
        if (messages.length) await handleMessages(sock, { ...update, messages });
    });

    // Liaison d'un compte pas encore enregistré : à CHAQUE nouvelle connexion, on redemande un code (ou un QR).
    // Un code n'est valable que pour la connexion qui l'a créé : après une coupure, l'ancien code ne marche plus.
    if (!sock.authState.creds.registered && t.mode) {
        if (t.mode === 'qr') {
            sock.ev.on('connection.update', async u => { if (u.qr) { try { t.qr = await QRCode.toDataURL(u.qr, { margin: 1, width: 360 }); t.status = 'waiting_qr'; } catch (e) { console.warn('[Tenant] QR :', e.message); } } });
        } else {
            let asked = false;
            const ask = async () => {
                if (asked || closed) return;
                asked = true;
                let lastError = '';
                for (let i = 0; i < 3 && !closed; i++) {
                    try {
                        const raw = await sock.requestPairingCode(number);
                        t.code = raw?.match(/.{1,4}/g)?.join('-') || raw;
                        t.status = 'waiting_code';
                        console.log(`[Tenant] code de liaison créé pour ${number.slice(0, 3)}…${number.slice(-2)}`);
                        return;
                    } catch (e) { lastError = `${e.output?.statusCode ?? ''} ${e.message}`.trim(); console.warn(`[Tenant] code refusé (essai ${i + 1}/3) : ${lastError}`); await sleep(3000); }
                }
                if (closed) return;     // la connexion est tombée : la suivante redemandera un code
                const limited = /429|rate|over\s?limit|too many|try again/i.test(lastError);
                t.status = 'error';
                t.error = limited ? 'WhatsApp limite temporairement les demandes de code pour ce numéro. Attends plusieurs heures sans réessayer, ou utilise le QR code depuis un autre écran.' : `WhatsApp n’a pas fourni de code (${lastError || 'connexion fermée'}). Vérifie le numéro, supprime les anciens appareils liés dans WhatsApp, puis réessaie.`;
                setTimeout(() => forget(id), 60000);
            };
            sock.ev.on('connection.update', u => { if (u.qr) ask(); });
            setTimeout(ask, 12000);
        }
    }
    return t;
}

async function restoreOne(id) {
    const current = tenants.get(id);
    if (current && !current.restoring) return;   // déjà relié à nouveau entre-temps
    if (cluster.clustered && !cluster.primary && !(await cluster.ownerOf(id))) { tenants.delete(id); return; }
    if (cluster.clustered && (!hasRoomFor(id) || !(await cluster.claim(id)))) { tenants.delete(id); return; }
    const saved = await store.getSetting('tenants', id);
    if (!saved?.files && !saved?.names) { tenants.delete(id); return; }
    fs.mkdirSync(dirOf(id), { recursive: true });
    const sent = new Map();
    const bulk = !saved.files && cluster.clustered ? await cluster.loadFiles(id) : null;
    for (const name of saved.names || Object.keys(saved.files)) {
        const data = saved.files ? saved.files[name] : bulk ? bulk.get(name) : await store.getSetting('tfile:' + id, name);
        if (!data) continue;
        const buf = Buffer.from(data, 'base64');
        fs.writeFileSync(path.join(dirOf(id), path.basename(name)), buf);
        if (saved.names) sent.set(name, hash(buf));     // ancien format : tout sera réécrit une fois
    }
    tenants.set(id, { ...tenants.get(id), sent });
    await boot(id, saved.number, saved.secretHash, null);
    return true;
}

// Signe de vie, abandon des sessions reprises ailleurs, reprise de celles d'un serveur tombé.
async function syncCluster() {
    for (const [id, t] of tenants) {
        if (t.restoring || await cluster.claim(id)) continue;
        tenants.delete(id);                 // d'abord retirer : ni sauvegarde ni reconnexion
        clearInterval(t.timer);
        try { t.sock?.end(undefined); } catch { /* déjà fermé */ }
        fs.rmSync(dirOf(id), { recursive: true, force: true });
    }
    for (const id of await cluster.orphans()) {
        if (!hasRoom()) break;
        if (tenants.has(id)) continue;
        await refreshPersisted();
        await restoreOne(id);
    }
}

export async function restoreTenants() {
    if (cluster.clustered) {
        await cluster.heartbeat().catch(e => console.error('[Cluster]', e.message));
        // Signe de vie indépendant : une restauration ou une synchronisation lente ne doit jamais le bloquer.
        setInterval(() => cluster.heartbeat().catch(e => console.warn('[Cluster] signe de vie :', e.message)), Number(process.env.CLUSTER_SYNC_MS || 60000));
        let busy = false;
        setInterval(async () => {
            if (busy || !restoreDone) return;
            busy = true;
            try { await syncCluster(); } catch (e) { console.warn('[Cluster]', e.message); } finally { busy = false; }
        }, Number(process.env.CLUSTER_SYNC_MS || 60000));
    }
    // On laisse à l'ancienne instance le temps de sauvegarder et de se couper : deux instances sur le même compte se déconnectent mutuellement.
    const delay = process.env.TENANT_RESTORE_DELAY_MS !== undefined ? Number(process.env.TENANT_RESTORE_DELAY_MS) : 20000;
    await new Promise(r => setTimeout(r, delay));
    try {
        const index = (await store.getSetting('tenants', 'index')) || { ids: [] };
        // Réservation immédiate : la page affiche « reconnexion » au lieu de croire la session perdue.
        index.ids = [...new Set([...index.ids, ...await cluster.allIds()])];
        for (const id of index.ids) if (!tenants.has(id)) tenants.set(id, { status: 'restoring', restoring: true, number: '', secretHash: '' });
        for (const id of index.ids) {
            let booted = true;
            try { booted = await restoreOne(id); } catch (e) {
                console.error('[Tenant] restauration reportée :', e.message);
                setTimeout(() => restoreOne(id).catch(err => console.error('[Tenant] restauration :', err.message)), 60000);
            }
            if (booted) await new Promise(r => setTimeout(r, 3000));     // pas d'attente pour les entrées vides
        }
        console.log(`[Tenant] ${tenants.size} session(s) restaurée(s).`);
    } catch (e) { console.error('[Tenant] restauration impossible :', e.message); }
    finally { restoreDone = true; }
}

// ---------- API web ----------
function limited(ip, max = 5) {
    const now = Date.now();
    const list = (hits.get(ip) || []).filter(x => now - x < 3600000);
    list.push(now);
    hits.set(ip, list);
    return list.length > max;
}

export const tenantCount = () => tenants.size;
export const getTenantSock = id => { const t = tenants.get(id); return t?.status === 'connected' ? t.sock : null; };

export function mountTenantRoutes(app, express) {
    app.use('/api', express.json({ limit: '2kb' }));
    // Via l'aiguilleur, la limite porte sur le visiteur, avec un plafond global par relais (l'en-tête peut être imité).
    const tooMany = req => {
        const visitor = req.get('x-client-ip');
        return visitor ? limited(visitor) || limited('relais:' + req.ip, 60) : limited(req.ip);
    };
    app.get('/api/cluster', (req, res) => res.json({ id: cluster.SERVER_ID, count: tenants.size, capacity: MAX, room: restoreDone && hasRoom() }));
    app.post('/api/link', async (req, res) => {
        const number = String(req.body?.number || '').replace(/\D/g, '');
        if (number.length < 8 || number.length > 15) return res.status(400).json({ error: 'Numéro invalide : écris-le avec l’indicatif, sans + (ex. 237690000000).' });
        if (tooMany(req)) return res.status(429).json({ error: 'Trop d’essais. Réessaie dans une heure.' });
        const mode = req.body?.mode === 'qr' ? 'qr' : 'code';
        const id = tenantId(number);
        let existing = tenants.get(id);
        if (existing?.status === 'connected') return res.status(409).json({ error: 'Ce numéro est déjà connecté. Utilise ta clé pour le déconnecter.' });
        if (!existing && !hasRoom()) return res.status(503).json({ error: 'Le service est saturé pour le moment. Réessaie plus tard.' });
        // Numéro réservé pendant le redémarrage alors qu'il n'a plus de session : on le libère.
        if (existing?.restoring && !(await store.getSetting('tenants', id).catch(() => true))) { tenants.delete(id); existing = undefined; }
        // Une session déjà liée (en cours de reconnexion) ne doit pas pouvoir être effacée par quelqu'un qui tape le numéro.
        if (existing?.restoring || existing?.sock?.authState?.creds?.registered) return res.status(409).json({ error: 'Ce numéro est déjà lié et se reconnecte. Patiente quelques minutes, ou supprime l’appareil dans WhatsApp.' });
        if (cluster.clustered) {
            try {
                if (!(await cluster.claim(id))) return res.status(409).json({ error: 'Ce numéro est déjà géré par un autre serveur.', owner: await cluster.ownerOf(id) });
            } catch { return res.status(503).json({ error: 'Base indisponible, réessaie dans un instant.' }); }
        }
        if (existing) { await forget(id); await cluster.claim(id).catch(() => {}); }
        const secret = crypto.randomBytes(16).toString('hex');
        tenants.set(id, { number, secretHash: sha(secret), mode, status: 'starting', code: '', qr: '', createdAt: Date.now() });
        boot(id, number, sha(secret), mode).catch(async e => {
            console.error('[Tenant] démarrage :', e.message);
            const t = tenants.get(id);
            if (t) { t.status = 'error'; t.error = 'Impossible de démarrer la session. Réessaie dans une minute.'; setTimeout(() => forget(id), 60000); }
        });
        res.json({ id, key: secret });
    });
    app.get('/api/status', async (req, res) => {
        const id = String(req.query.id || ''), t = tenants.get(id);
        let unknown = restoreDone || Date.now() - bootAt > 600000 ? 'none' : 'restoring';
        // Pendant une restauration, une session absente de la base ne doit pas rester en « reconnexion ».
        if (!t && unknown === 'restoring') try { if (!(await store.getSetting('tenants', id.slice(0, 12)))) unknown = 'none'; } catch { /* base indisponible : on patiente */ }
        res.json({ status: t?.status || unknown, code: t?.status === 'waiting_code' ? t.code : '', qr: t?.status === 'waiting_qr' ? t.qr : '', mode: t?.mode || '', error: t?.error || '' });
    });
    app.post('/api/unlink', async (req, res) => {
        const id = String(req.body?.id || '');
        const t = tenants.get(id);
        if (!t || t.secretHash !== sha(req.body?.key || '')) return res.status(403).json({ error: 'Clé invalide.' });
        try { await t.sock.logout(); } catch { /* déjà déconnecté */ }
        await forget(id);
        res.json({ ok: true });
    });
    app.get('/join', (req, res) => res.sendFile(path.join(process.cwd(), 'public', 'join.html')));
    if (process.env.PUBLIC_MODE === 'true') app.get('/', (req, res) => res.redirect('/join'));
    // Sur le plan gratuit Render, le service s'endort après 15 min sans visite : un ping régulier le garde éveillé.
    const self = process.env.RENDER_EXTERNAL_URL;
    if (self && process.env.PUBLIC_MODE === 'true') setInterval(() => fetch(`${self}/health`).catch(() => {}), 600000);
}

