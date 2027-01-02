/** Tâches programmées : rappels et actions différées, uniques ou récurrentes, persistantes. */
import store from './lightweight_store.js';

const ZONES = { 227: 'Africa/Niamey', 237: 'Africa/Douala', 225: 'Africa/Abidjan', 221: 'Africa/Dakar', 223: 'Africa/Bamako', 226: 'Africa/Ouagadougou', 228: 'Africa/Lome', 229: 'Africa/Porto-Novo',
    224: 'Africa/Conakry', 235: 'Africa/Ndjamena', 241: 'Africa/Libreville', 242: 'Africa/Brazzaville', 243: 'Africa/Kinshasa', 212: 'Africa/Casablanca', 213: 'Africa/Algiers', 216: 'Africa/Tunis',
    234: 'Africa/Lagos', 233: 'Africa/Accra', 250: 'Africa/Kigali', 254: 'Africa/Nairobi', 222: 'Africa/Nouakchott', 257: 'Africa/Bujumbura', 236: 'Africa/Bangui', 240: 'Africa/Malabo',
    253: 'Africa/Djibouti', 261: 'Indian/Antananarivo', 230: 'Indian/Mauritius', 33: 'Europe/Paris', 32: 'Europe/Brussels', 41: 'Europe/Zurich', 44: 'Europe/London', 49: 'Europe/Berlin' };
const KEY = ['ghost', 'tasks'];
const MAX_PER_USER = 25, MIN_EVERY = 5, HORIZON = 366 * 86400000;
let tasks = null, queue = Promise.resolve(), timer = null;
export let mainSock = () => global.ghostMainSock || null;
export let tenantSock = () => null;
export const wire = ({ tenant }) => { if (tenant) tenantSock = tenant; };

export function tzFor(senderId, botId = '') {
    for (const raw of [senderId, botId]) {
        const d = String(raw || '').split('@')[0].split(':')[0].replace(/\D/g, '');
        for (const len of [3, 2]) if (ZONES[d.slice(0, len)]) return ZONES[d.slice(0, len)];
    }
    return process.env.GHOST_TZ || 'UTC';
}
const validTz = tz => { try { new Intl.DateTimeFormat('fr-FR', { timeZone: tz }); return true; } catch { return false; } };
const offset = (ts, tz) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ts)).map(x => [x.type, x.value]));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ts / 1000) * 1000;
};
/** « 2026-12-20T07:30 » exprimé dans le fuseau tz -> timestamp UTC en ms. */
export function localToUtc(local, tz) {
    const m = String(local).match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
    if (!m) return NaN;
    const guess = Date.UTC(m[1], m[2] - 1, m[3], m[4], m[5]);
    let utc = guess - offset(guess, tz);
    utc = guess - offset(utc, tz);
    return utc;
}
export const fmt = (ts, tz) => new Intl.DateTimeFormat('fr-FR', { timeZone: tz, dateStyle: 'full', timeStyle: 'short' }).format(new Date(ts));
export const clockLine = tz => `Date et heure locales de la personne : ${fmt(Date.now(), tz)} (fuseau ${tz}).`;

async function load() {
    if (tasks) return tasks;
    try { tasks = (await store.getSetting(KEY[0], KEY[1])) || []; } catch { tasks = []; }
    return tasks;
}
const save = () => { queue = queue.then(() => store.saveSetting(KEY[0], KEY[1], tasks)).catch(e => console.warn('[Tâches] sauvegarde impossible :', e.message)); return queue; };

function nextRun(t, from = Date.now()) {
    const step = t.every ? t.every * 60000 : { hourly: 3600000, daily: 86400000, weekly: 604800000 }[t.repeat];
    let r = t.runAt;
    if (t.repeat === 'monthly') { while (r <= from) { const d = new Date(r); d.setUTCMonth(d.getUTCMonth() + 1); r = d.getTime(); } return r; }
    if (!step) return null;
    while (r <= from) r += step;
    return r;
}

export async function addTask({ chatId, senderId, name, owner, tenant, kind, text, at, inMinutes, repeat = 'none', every, timezone, botId, callTo, media, notify, target, attachment }) {
    await load();
    const tz = timezone && validTz(timezone) ? timezone : tzFor(senderId, botId);
    text = String(text || '').trim().slice(0, 500);
    const KINDS = ['do', 'call', 'status', 'channel'];
    kind = KINDS.includes(kind) ? kind : 'reminder';
    if (kind === 'channel' && !String(target || '').endsWith('@newsletter')) return { error: 'Indique la chaîne : réponds à un message de la chaîne, ou donne son lien d’invitation.' };
    if (!text && !attachment) return { error: 'Il manque le contenu de la tâche.' };
    let runAt = Number.isFinite(Number(inMinutes)) && Number(inMinutes) > 0 ? Date.now() + Number(inMinutes) * 60000 : localToUtc(at, tz);
    if (!Number.isFinite(runAt)) return { error: 'Heure non comprise. Donne at au format AAAA-MM-JJTHH:MM (heure locale) ou in_minutes.' };
    if (runAt < Date.now() - 60000) return { error: 'Cette date est déjà passée.' };
    if (runAt > Date.now() + HORIZON) return { error: 'Je ne programme pas au-delà d’un an.' };
    repeat = ['none', 'hourly', 'daily', 'weekly', 'monthly'].includes(repeat) ? repeat : 'none';
    every = Number(every) > 0 ? Math.max(MIN_EVERY, Math.floor(Number(every))) : 0;
    if (tasks.filter(t => t.senderId === senderId && t.tenant === tenant).length >= MAX_PER_USER) return { error: `Limite de ${MAX_PER_USER} tâches atteinte. Annule-en une d’abord.` };
    if (attachment?.data && Buffer.byteLength(attachment.data, 'base64') > 1.5e6) return { error: 'Le média est trop lourd pour être programmé (1,5 Mo maximum).' };
    const t = { id: Math.random().toString(36).slice(2, 7), tenant: tenant || '', chatId, senderId, name: name || '', owner: Boolean(owner), kind, callTo: callTo || '', target: target || '', attachment: attachment || null, media: media === 'video' ? 'video' : 'audio', notify: notify !== false, text, runAt: Math.max(runAt, Date.now() + 5000), repeat, every, tz, tries: 0 };
    tasks.push(t);
    await save();
    return { id: t.id, quand: fmt(t.runAt, tz), repetition: every ? `toutes les ${every} min` : repeat, fuseau: tz, type: t.kind };
}
export const listTasks = async (senderId, tenant) => (await load()).filter(t => t.senderId === senderId && t.tenant === (tenant || '')).map(t => ({ id: t.id, type: t.kind, texte: t.text, contact: t.callTo ? String(t.callTo).split('@')[0] : undefined, prochaine: fmt(t.runAt, t.tz), repetition: t.every ? `toutes les ${t.every} min` : t.repeat }));
export const rawTasksFor = async (senderId, tenant) => (await load()).filter(t => t.senderId === senderId && t.tenant === (tenant || ''));
export async function cancelTask(senderId, tenant, id) {
    await load();
    const before = tasks.length;
    tasks = tasks.filter(t => !(t.senderId === senderId && t.tenant === (tenant || '') && (id === 'all' || t.id === id)));
    await save();
    return before - tasks.length;
}

async function run(t) {
    const sock = t.tenant ? tenantSock(t.tenant) : mainSock();
    if (!sock) return false;
    if (t.kind === 'call') {
        const token = await sock.createCallLink(t.media, undefined, 20000);
        if (!token) throw new Error('lien d\'appel non créé');
        const link = `https://call.whatsapp.com/${t.media}/${token}`;
        const who = String(t.callTo).split('@')[0];
        await sock.sendMessage(t.chatId, { text: `Appel ${t.media === 'video' ? 'vidéo' : 'audio'} prévu avec +${who}${t.text ? ` (${t.text})` : ''}.\nTouche ce lien pour lancer l'appel :\n${link}` });
        if (t.notify) await sock.sendMessage(t.callTo, { text: `${t.name || 'Un contact'} t'invite à un appel ${t.media === 'video' ? 'vidéo' : 'audio'} WhatsApp${t.text ? ` : ${t.text}` : ''}.\nTouche ce lien pour le rejoindre :\n${link}` });
        return true;
    }
    if (t.kind === 'reminder') {
        const group = t.chatId.endsWith('@g.us');
        await sock.sendMessage(t.chatId, { text: `${group ? `@${String(t.senderId).split('@')[0]} ` : ''}Rappel : ${t.text}`, ...(group ? { mentions: [t.senderId] } : {}) });
        return true;
    }
    if (t.kind === 'status' || t.kind === 'channel') {
        const jid = t.kind === 'status' ? 'status@broadcast' : t.target;
        const content = t.attachment ? { [t.attachment.type]: Buffer.from(t.attachment.data, 'base64'), caption: t.text || undefined } : { text: t.text };
        await sock.sendMessage(jid, content, t.kind === 'status' ? { backgroundColor: '#0a6b58' } : {});
        if (t.chatId !== jid) await sock.sendMessage(t.chatId, { text: t.kind === 'status' ? 'Statut publié.' : 'Message publié dans la chaîne.' }).catch(() => {});
        return true;
    }
    const { handleGhostMessage } = await import('./ghost-agent.js');
    const message = { key: { remoteJid: t.chatId, fromMe: false, id: `task-${t.id}-${Date.now()}`, ...(t.chatId.endsWith('@g.us') ? { participant: t.senderId } : {}) }, message: { conversation: `Ghost ${t.text}` }, pushName: t.name || 'Tâche programmée' };
    await handleGhostMessage(sock, message, { chatId: t.chatId, senderId: t.senderId, isGroup: t.chatId.endsWith('@g.us'), senderIsOwnerOrSudo: t.owner, observationOnly: false, force: true });
    return true;
}

async function tick() {
    await load();
    const now = Date.now();
    let changed = false;
    for (const t of tasks.filter(x => x.runAt <= now)) {
        let done = false;
        if (now - t.runAt > 12 * 3600000 && t.repeat === 'none' && !t.every) done = true;      // trop en retard : abandon
        else { try { done = await run(t); } catch (e) { console.warn('[Tâches] échec :', e.message); done = ++t.tries >= 3; } }
        if (!done) continue;
        changed = true; t.tries = 0;
        const n = (t.repeat !== 'none' || t.every) ? nextRun(t, now) : null;
        if (n) t.runAt = n; else tasks = tasks.filter(x => x !== t);
    }
    if (changed) await save();
}
export function startScheduler() {
    if (timer) return;
    timer = setInterval(() => tick().catch(e => console.warn('[Tâches]', e.message)), 15000);
    console.log('[Tâches] planificateur démarré.');
}
