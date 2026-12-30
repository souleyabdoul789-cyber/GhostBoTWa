/**
 * Pont Termux : le TÉLÉPHONE appelle le serveur (rien à ouvrir chez lui), tout est chiffré en AES-256-GCM
 * avec une clé tirée du jeton. Réservé aux numéros de GHOST_BRIDGE_NUMBERS.
 */
import crypto from 'crypto';
import fs from 'fs';
import store from './lightweight_store.js';
import * as cluster from './cluster.js';
import { unlimited } from './ghost-models.js';

const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
export const ADMINS = String(process.env.GHOST_BRIDGE_NUMBERS || '22784220482,22788034961').split(',').map(s => s.replace(/\D/g, '')).filter(Boolean);
const idOf = number => sha(`ghost:${number}`).slice(0, 12);
export const isAdmin = n => ADMINS.includes(n);

// Bêta-testeurs : liste et quotas dans la base (partagés entre serveurs), ajoutés par un propriétaire.
let testers = [], premium = [], loadedAt = 0;
export const isSubscriber = n => isAdmin(n) || premium.includes(n);
export async function refresh(force = false) {
    if (!force && Date.now() - loadedAt < 15000) return;
    loadedAt = Date.now();
    try {
        testers = (await store.getSetting('bridge', 'testers')) || [];
        if (cluster.clustered) premium = (await cluster.listSettings('premium')).filter(([, p]) => p.until > Date.now()).map(([n]) => n);
        unlimited.clear();
        for (const n of [...ADMINS, ...premium]) unlimited.add(idOf(n));
    } catch { /* base indisponible : on garde les listes */ }
}
setTimeout(() => refresh(true), 3000).unref();
setInterval(() => refresh(), 60000).unref();
const allowed = n => isSubscriber(n) || testers.includes(n);
export const numberOf = sock => [...ADMINS, ...premium, ...testers].find(n => sock?.tenantId === idOf(n)) || null;

export async function quota(n) {
    if (isSubscriber(n)) return { left: Infinity };
    const q = (await store.getSetting('bridge', 'quota:' + n)) || { max: 0, used: 0 };
    return { ...q, left: Math.max(0, q.max - q.used) };
}
/** Retire une commande du quota. Aucun renouvellement : ré-ajouter un testeur ne remet rien à zéro. */
export async function consume(n) {
    if (isSubscriber(n)) return true;
    const q = await quota(n);
    if (!q.left) return false;
    await store.saveSetting('bridge', 'quota:' + n, { max: q.max, used: q.used + 1 });
    return true;
}
export async function addTester(n, max) {
    await refresh(true);
    const old = await store.getSetting('bridge', 'quota:' + n);
    if (!old) await store.saveSetting('bridge', 'quota:' + n, { max, used: 0 });
    testers = [...new Set([...testers, n])];
    await store.saveSetting('bridge', 'testers', testers);
    return quota(n);
}
export async function removeTester(n) {
    await refresh(true);
    testers = testers.filter(x => x !== n);
    await store.saveSetting('bridge', 'testers', testers);
    await unpair(n);
}
export const listTesters = async () => { await refresh(true); return Promise.all(testers.map(async n => ({ n, ...await quota(n) }))); };

const state = new Map();     // numéro -> { seen, info, memory, queue, waiting, wake }
const of = n => { if (!state.has(n)) state.set(n, { seen: 0, info: '', memory: null, queue: [], waiting: new Map(), wake: null }); return state.get(n); };

const seal = (key, data) => {
    const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key, iv);
    const body = Buffer.concat([c.update(JSON.stringify(data)), c.final()]);
    return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64');
};
const open = (key, box) => {
    const b = Buffer.from(String(box), 'base64'), d = crypto.createDecipheriv('aes-256-gcm', key, b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]));
};

export const TOKEN = /^GHOST(-[A-HJ-NP-Z2-9]{4}){4}$/;
export async function pair(number, token) {
    const clean = String(token || '').trim().toUpperCase();
    if (!TOKEN.test(clean)) return false;
    const key = sha(clean), kid = sha(key).slice(0, 32);
    await unpair(number);
    await store.saveSetting('bridge', kid, { number, key });
    await store.saveSetting('bridge', 'n:' + number, { kid });
    return true;
}
export async function unpair(number) {
    const old = (await store.getSetting('bridge', 'n:' + number))?.kid;
    if (old) await store.saveSetting('bridge', old, null);
    await store.saveSetting('bridge', 'n:' + number, null);
    state.delete(number);
    return Boolean(old);
}

export const online = n => Date.now() - (state.get(n)?.seen || 0) < 60000;
export const summary = n => online(n) ? `téléphone en ligne (${state.get(n).info})` : 'téléphone hors ligne';
export const memoryOf = n => state.get(n)?.memory || '';

/** Envoie une commande au téléphone et attend son résultat. */
export function exec(number, cmd, timeout = 120000) {
    if (!online(number)) return Promise.resolve({ code: -1, timedOut: false, raw: 'Le téléphone ne répond pas. Ouvre Termux et lance : ghost' });
    const s = of(number), id = crypto.randomUUID();
    return new Promise(resolve => {
        const timer = setTimeout(() => { s.waiting.delete(id); s.queue = s.queue.filter(c => c.id !== id); resolve({ code: -1, timedOut: true, raw: 'Pas de réponse du téléphone.' }); }, timeout + 30000);
        s.waiting.set(id, r => { clearTimeout(timer); resolve({ code: r.code, timedOut: r.timedOut, raw: r.out }); });
        s.queue.push({ id, cmd, timeout });
        s.wake?.();
    });
}

const unknown = new Map();   // évite d'interroger la base à chaque appel inconnu
export function mountBridge(app, express, hosts) {
    for (const [route, file] of [['/ghost-connect.sh', 'ghost-connect.sh'], ['/ghost-connector.mjs', 'ghost-connector.mjs']]) {
        app.get(route, (req, res) => res.type('text/plain').send(fs.readFileSync(new URL(`../tools/${file}`, import.meta.url), 'utf8')));
    }
    app.post('/api/bridge/poll', express.json({ limit: '200kb' }), async (req, res) => {
        try {
            const kid = String(req.body?.kid || '');
            if (!/^[0-9a-f]{32}$/.test(kid) || Date.now() - (unknown.get(kid) || 0) < 20000) return res.status(404).end();
            const link = await store.getSetting('bridge', kid);
            if (link && !allowed(link.number)) await refresh();
            if (!link || !allowed(link.number)) { if (unknown.size > 1000) unknown.clear(); unknown.set(kid, Date.now()); return res.status(404).end(); }
            if (!hosts(idOf(link.number))) return res.status(421).end();       // la session est sur un autre serveur
            const key = Buffer.from(link.key, 'hex'), msg = open(key, req.body.box);
            if (Math.abs(Date.now() - msg.ts) > 300000) return res.status(401).json({ error: 'horloge' });
            const s = of(link.number);
            s.seen = Date.now();
            if (msg.hello) { s.info = String(msg.hello.info).slice(0, 120); s.memory = String(msg.hello.memory).slice(-4000); }
            for (const r of msg.results || []) { s.waiting.get(r.id)?.(r); s.waiting.delete(r.id); }
            if (!s.queue.length && !(msg.results || []).length) {
                await new Promise(done => { const t = setTimeout(done, 25000); s.wake = () => { clearTimeout(t); done(); }; });
                s.wake = null;
            }
            if (res.socket?.destroyed) return;
            s.seen = Date.now();
            res.json({ box: seal(key, { ts: Date.now(), cmds: s.queue.splice(0), needHello: s.memory === null }) });
        } catch { res.status(400).end(); }
    });
}
