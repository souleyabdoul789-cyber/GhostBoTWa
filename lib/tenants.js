/** Mode public : une session WhatsApp indépendante par numéro, liée depuis une page web. */
import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, makeCacheableSignalKeyStore, Browsers } from '@whiskeysockets/baileys';
import NodeCache from 'node-cache';
import pino from 'pino';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import store from './lightweight_store.js';
import { isOn } from './ghost-switch.js';

const ROOT = path.join(process.cwd(), 'session', 'tenants');
const MAX = Number(process.env.MAX_TENANTS || 5);
const tenants = new Map();   // id -> { number, secretHash, sock, status, code, timer }
const hits = new Map();

const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
export const tenantId = number => sha(`ghost:${number}`).slice(0, 12);

// Commandes qui touchent le serveur ou des réglages partagés : jamais pour un utilisateur public.
const DENY = new Set(['addplugin', 'delplugin', 'getfile', 'inspect', 'update', 'reload', 'gitpull', 'manage', 'sudo', 'rentbot', 'listrent', 'stoprent',
    'clearsession', 'cleartmp', 'sysinfo', 'speedtest', 'crun', 'fetch', 'getpage', 'gitclone', 'gitclone2', 'perf', 'maintenance', 'pair', 'mode', 'settings', 'chatbot', 'ghosthistory', 'script', 'gitinfo']);
const ALLOW_OWNER = new Set(['setpp', 'setbio', 'privacy', 'pinchat', 'archivechat', 'clearchat', 'star', 'stealth']);

export function tenantBlocks(sock, plugin) {
    if (!sock?.tenantId) return false;
    const name = String(plugin?.command || '').toLowerCase();
    if (DENY.has(name)) return true;
    return Boolean((plugin?.ownerOnly || plugin?.strictOwnerOnly) && !ALLOW_OWNER.has(name));
}

// ---------- persistance (la session survit aux redémarrages si une base est configurée) ----------
const dirOf = id => path.join(ROOT, id);
const fingerprint = id => { try { return fs.readdirSync(dirOf(id)).map(f => { const s = fs.statSync(path.join(dirOf(id), f)); return `${f}${s.size}${s.mtimeMs}`; }).join('|'); } catch { return ''; } };

async function backup(id) {
    const t = tenants.get(id);
    if (!t) return;
    const fp = fingerprint(id);
    if (fp === t.fp) return;
    t.fp = fp;
    const files = {};
    for (const f of fs.readdirSync(dirOf(id))) files[f] = fs.readFileSync(path.join(dirOf(id), f)).toString('base64');
    await store.saveSetting('tenants', id, { number: t.number, secretHash: t.secretHash, files, at: Date.now() });
    const index = (await store.getSetting('tenants', 'index')) || { ids: [] };
    if (!index.ids.includes(id)) await store.saveSetting('tenants', 'index', { ids: [...index.ids, id] });
}

async function forget(id) {
    const t = tenants.get(id);
    clearInterval(t?.timer);
    try { t?.sock?.end?.(undefined); } catch { /* déjà fermé */ }
    tenants.delete(id);
    fs.rmSync(dirOf(id), { recursive: true, force: true });
    await store.saveSetting('tenants', id, null).catch(() => {});
    const index = (await store.getSetting('tenants', 'index').catch(() => null)) || { ids: [] };
    await store.saveSetting('tenants', 'index', { ids: index.ids.filter(x => x !== id) }).catch(() => {});
}

// ---------- cycle de vie d'une session ----------
async function boot(id, number, secretHash, wantCode) {
    fs.mkdirSync(dirOf(id), { recursive: true });
    const { state, saveCreds } = await useMultiFileAuthState(dirOf(id));
    const { version } = await fetchLatestBaileysVersion();
    const sock = makeWASocket({
        version, logger: pino({ level: 'silent' }), printQRInTerminal: false, browser: Browsers.macOS('Chrome'),
        auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'fatal' })) },
        markOnlineOnConnect: false, msgRetryCounterCache: new NodeCache(), connectTimeoutMs: 120000, defaultQueryTimeoutMs: 0, keepAliveIntervalMs: 30000
    });
    sock.tenantId = id;
    const old = tenants.get(id);
    clearInterval(old?.timer);
    const t = { number, secretHash, sock, status: 'starting', code: old?.code || '', fp: old?.fp || '', tries: old?.tries || 0, createdAt: old?.createdAt || Date.now() };
    tenants.set(id, t);
    t.timer = setInterval(() => backup(id).catch(() => {}), 120000);

    sock.ev.on('creds.update', async () => { await saveCreds(); backup(id).catch(() => {}); });
    sock.ev.on('connection.update', async ({ connection, lastDisconnect }) => {
        if (connection === 'open') { t.status = 'connected'; t.code = ''; t.tries = 0; backup(id).catch(() => {}); }
        if (connection !== 'close') return;
        const reason = lastDisconnect?.error?.output?.statusCode;
        if (reason === DisconnectReason.loggedOut) return forget(id);
        if (!sock.authState.creds.registered && Date.now() - t.createdAt > 300000) return forget(id);
        t.status = 'reconnecting';
        t.tries++;
        setTimeout(() => boot(id, number, secretHash, false).catch(e => console.error('[Tenant]', e.message)), Math.min(60000, 3000 * t.tries));
    });
    const { handleMessages } = await import('./messageHandler.js');
    sock.ev.on('messages.upsert', async update => {
        // Par défaut Ghost est éteint pour les autres : il n'agit que sur les messages du propriétaire du compte,
        // ou dans les discussions où il a écrit !G on.
        const messages = (update.messages || []).filter(m => m.key?.fromMe || isOn(m.key?.remoteJid, id));
        if (messages.length) await handleMessages(sock, { ...update, messages });
    });

    if (wantCode && !sock.authState.creds.registered) {
        await new Promise(r => setTimeout(r, 4000));
        const raw = await sock.requestPairingCode(number);
        t.code = raw?.match(/.{1,4}/g)?.join('-') || raw;
        t.status = 'waiting_code';
    }
    return t;
}

export async function restoreTenants() {
    try {
        const index = (await store.getSetting('tenants', 'index')) || { ids: [] };
        for (const id of index.ids) {
            const saved = await store.getSetting('tenants', id);
            if (!saved?.files) continue;
            fs.mkdirSync(dirOf(id), { recursive: true });
            for (const [name, data] of Object.entries(saved.files)) fs.writeFileSync(path.join(dirOf(id), path.basename(name)), Buffer.from(data, 'base64'));
            await boot(id, saved.number, saved.secretHash, false);
            await new Promise(r => setTimeout(r, 3000));
        }
        console.log(`[Tenant] ${tenants.size} session(s) restaurée(s).`);
    } catch (e) { console.error('[Tenant] restauration impossible :', e.message); }
}

// ---------- API web ----------
function limited(ip, max = 5) {
    const now = Date.now();
    const list = (hits.get(ip) || []).filter(x => now - x < 3600000);
    list.push(now);
    hits.set(ip, list);
    return list.length > max;
}

export function mountTenantRoutes(app, express) {
    app.use('/api', express.json({ limit: '2kb' }));
    app.post('/api/link', async (req, res) => {
        const number = String(req.body?.number || '').replace(/\D/g, '');
        if (number.length < 8 || number.length > 15) return res.status(400).json({ error: 'Numéro invalide : écris-le avec l’indicatif, sans + (ex. 237690000000).' });
        if (limited(req.ip)) return res.status(429).json({ error: 'Trop d’essais. Réessaie dans une heure.' });
        const id = tenantId(number);
        const existing = tenants.get(id);
        if (existing?.status === 'connected') return res.status(409).json({ error: 'Ce numéro est déjà connecté. Utilise ta clé pour le déconnecter.' });
        if (!existing && tenants.size >= MAX) return res.status(503).json({ error: 'Le service est complet pour le moment. Réessaie plus tard.' });
        try {
            if (existing) await forget(id);
            const secret = crypto.randomBytes(16).toString('hex');
            const t = await boot(id, number, sha(secret), true);
            res.json({ id, key: secret, code: t.code });
        } catch (e) {
            console.error('[Tenant] liaison :', e.message);
            await forget(id);
            res.status(500).json({ error: 'WhatsApp n’a pas donné de code. Réessaie dans une minute.' });
        }
    });
    app.get('/api/status', (req, res) => {
        const t = tenants.get(String(req.query.id || ''));
        res.json({ status: t?.status || 'none', code: t?.status === 'waiting_code' ? t.code : '' });
    });
    app.post('/api/unlink', async (req, res) => {
        const id = String(req.body?.id || '');
        const t = tenants.get(id);
        if (!t || t.secretHash !== sha(req.body?.key || '')) return res.status(403).json({ error: 'Clé invalide.' });
        try { await t.sock.logout(); } catch { /* déjà déconnecté */ }
        await forget(id);
        res.json({ ok: true });
    });
    app.get('/join', (req, res) => res.type('html').send(PAGE(MAX)));
    if (process.env.PUBLIC_MODE === 'true') app.get('/', (req, res) => res.redirect('/join'));
    // Sur le plan gratuit Render, le service s'endort après 15 min sans visite : un ping régulier le garde éveillé.
    const self = process.env.RENDER_EXTERNAL_URL;
    if (self && process.env.PUBLIC_MODE === 'true') setInterval(() => fetch(`${self}/health`).catch(() => {}), 600000);
}

const PAGE = max => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ghost — relier mon WhatsApp</title>
<style>body{margin:0;background:#0f172a;color:#e5e7eb;font-family:system-ui,sans-serif;display:flex;justify-content:center;padding:24px}main{max-width:420px;width:100%}
h1{margin:0 0 4px}p,li{line-height:1.5;color:#cbd5e1}input,button{width:100%;box-sizing:border-box;padding:14px;border-radius:12px;border:0;font-size:16px;margin-top:10px}
input{background:#1e293b;color:#fff}button{background:#25d366;color:#04210f;font-weight:700}button.s{background:#334155;color:#fff}
.code{font-size:34px;letter-spacing:4px;text-align:center;background:#1e293b;border-radius:12px;padding:16px;margin:12px 0;font-weight:700}.box{background:#1e293b;border-radius:12px;padding:12px;margin-top:14px;font-size:14px}.err{color:#fca5a5}</style></head><body><main>
<h1>👻 Ghost</h1><p>Relie ton WhatsApp à Ghost. Ta session est indépendante de celle des autres.</p>
<div class="box"><b>À savoir avant de continuer</b><ul><li>Ghost a accès à ton compte comme un appareil lié : il peut lire et envoyer des messages en ton nom. Ne continue que pour ton propre numéro.</li><li>Par défaut Ghost ne répond à personne d’autre que toi. Écris <b>!G on</b> dans une discussion pour l’y activer, ou <b>!me ta question</b> pour lui parler.</li><li>Tu peux te déconnecter ici ou dans WhatsApp &gt; Appareils connectés. Places disponibles : ${max}.</li></ul></div>
<div id="f"><input id="n" inputmode="numeric" placeholder="Ton numéro avec indicatif, ex. 237690000000"><button id="go">Obtenir mon code</button></div>
<div id="r"></div><p id="e" class="err"></p>
<script>
const $=i=>document.getElementById(i);let poll;const S=()=>{try{return JSON.parse(localStorage.getItem('ghost')||'null')}catch{return null}};
async function api(p,b){const r=await fetch(p,b?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}:{});return{ok:r.ok,d:await r.json()}}
function show(id){clearInterval(poll);poll=setInterval(async()=>{const{d}=await api('/api/status?id='+id);const r=$('r');
if(d.status==='waiting_code')r.innerHTML='<p>Sur ton téléphone : WhatsApp &gt; Appareils connectés &gt; Connecter un appareil &gt; <b>Associer avec le numéro de téléphone</b>, puis tape ce code :</p><div class="code">'+d.code+'</div>';
else if(d.status==='connected'){clearInterval(poll);$('f').style.display='none';r.innerHTML='<div class="box">✅ <b>Ghost est actif sur ton compte.</b><br>Écris <b>!me salut</b> dans n’importe quelle discussion, ou <b>!menu</b>.</div><button class="s" id="u">Me déconnecter</button>';$('u').onclick=unlink}
else if(d.status==='none'){clearInterval(poll);r.innerHTML='';$('f').style.display='block'}},3000)}
async function unlink(){const s=S();if(!s)return;const{ok,d}=await api('/api/unlink',s);if(ok){localStorage.removeItem('ghost');location.reload()}else $('e').textContent=d.error}
$('go').onclick=async()=>{$('e').textContent='';$('go').disabled=true;const{ok,d}=await api('/api/link',{number:$('n').value});$('go').disabled=false;
if(!ok)return $('e').textContent=d.error;localStorage.setItem('ghost',JSON.stringify({id:d.id,key:d.key}));show(d.id)};
const s=S();if(s)show(s.id);
</script></main></body></html>`;
