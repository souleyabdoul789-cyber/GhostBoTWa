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
const MAX = Number(process.env.MAX_TENANTS || 200);
const MEM_LIMIT = Number(process.env.MEM_LIMIT_MB || 512) * 1024 * 1024;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const hasRoom = () => tenants.size < MAX && process.memoryUsage().rss < MEM_LIMIT * 0.85;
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
    const version = await Promise.race([fetchLatestBaileysVersion().then(v => v.version), sleep(8000).then(() => undefined)]).catch(() => undefined);
    const sock = makeWASocket({
        ...(version ? { version } : {}), logger: pino({ level: 'silent' }), printQRInTerminal: false, browser: Browsers.macOS('Chrome'),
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
        let asked = false;
        const ask = async () => {
            if (asked) return;
            asked = true;
            for (let i = 0; i < 4; i++) {
                try {
                    const raw = await sock.requestPairingCode(number);
                    t.code = raw?.match(/.{1,4}/g)?.join('-') || raw;
                    t.status = 'waiting_code';
                    return;
                } catch (e) { console.warn(`[Tenant] code refusé (essai ${i + 1}) : ${e.message}`); await sleep(4000); }
            }
            t.status = 'error';
            t.error = 'WhatsApp n’a pas fourni de code pour ce numéro. Vérifie le numéro puis réessaie dans quelques minutes.';
            setTimeout(() => forget(id), 60000);
        };
        sock.ev.on('connection.update', u => { if (u.qr) ask(); });
        setTimeout(ask, 15000);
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
        if (!existing && !hasRoom()) return res.status(503).json({ error: 'Le service est saturé pour le moment. Réessaie plus tard.' });
        if (existing) await forget(id);
        const secret = crypto.randomBytes(16).toString('hex');
        tenants.set(id, { number, secretHash: sha(secret), status: 'starting', code: '', createdAt: Date.now() });
        boot(id, number, sha(secret), true).catch(async e => {
            console.error('[Tenant] démarrage :', e.message);
            const t = tenants.get(id);
            if (t) { t.status = 'error'; t.error = 'Impossible de démarrer la session. Réessaie dans une minute.'; setTimeout(() => forget(id), 60000); }
        });
        res.json({ id, key: secret });
    });
    app.get('/api/status', (req, res) => {
        const t = tenants.get(String(req.query.id || ''));
        res.json({ status: t?.status || 'none', code: t?.status === 'waiting_code' ? t.code : '', error: t?.error || '' });
    });
    app.post('/api/unlink', async (req, res) => {
        const id = String(req.body?.id || '');
        const t = tenants.get(id);
        if (!t || t.secretHash !== sha(req.body?.key || '')) return res.status(403).json({ error: 'Clé invalide.' });
        try { await t.sock.logout(); } catch { /* déjà déconnecté */ }
        await forget(id);
        res.json({ ok: true });
    });
    app.get('/join', (req, res) => res.type('html').send(PAGE()));
    if (process.env.PUBLIC_MODE === 'true') app.get('/', (req, res) => res.redirect('/join'));
    // Sur le plan gratuit Render, le service s'endort après 15 min sans visite : un ping régulier le garde éveillé.
    const self = process.env.RENDER_EXTERNAL_URL;
    if (self && process.env.PUBLIC_MODE === 'true') setInterval(() => fetch(`${self}/health`).catch(() => {}), 600000);
}

const PAGE = () => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ghost - Connexion WhatsApp</title>
<style>
:root{--bg:#fff;--fg:#17202b;--mut:#566170;--line:#cfd6de;--acc:#0b5d45;--accfg:#fff;--err:#b42318}
@media(prefers-color-scheme:dark){:root{--bg:#10151b;--fg:#e6eaee;--mut:#9aa6b2;--line:#2b3540;--acc:#3fb58b;--accfg:#06241a;--err:#ff8a80}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:560px;margin:0 auto;padding:40px 20px 64px}
h1{font-size:28px;margin:0 0 6px;font-weight:650;letter-spacing:-.01em}h2{font-size:16px;margin:32px 0 8px;font-weight:650}
p{margin:0 0 12px;color:var(--mut)}label{display:block;font-weight:600;margin:24px 0 6px}
input{width:100%;padding:12px;border:1px solid var(--line);border-radius:4px;background:transparent;color:var(--fg);font:inherit}
input:focus,button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
button{padding:12px 18px;border:1px solid var(--acc);border-radius:4px;background:var(--acc);color:var(--accfg);font:inherit;font-weight:600;cursor:pointer;margin-top:12px}
button.alt{background:transparent;color:var(--fg);border-color:var(--line)}button:disabled{opacity:.6;cursor:wait}
.code{font:600 34px/1.2 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.08em;padding:16px;border:1px solid var(--line);border-radius:4px;margin:14px 0}
ol,ul{margin:0 0 12px;padding-left:20px;color:var(--mut)}li{margin:4px 0}.err{color:var(--err);min-height:1.5em}.ok{color:var(--acc);font-weight:600}
hr{border:0;border-top:1px solid var(--line);margin:32px 0}
</style></head><body><main>
<h1>Ghost</h1>
<p>Assistant WhatsApp. Relie ton numéro pour l’utiliser depuis ton propre compte.</p>
<section id="form">
<label for="n">Numéro WhatsApp, avec l’indicatif du pays, sans le signe +</label>
<input id="n" inputmode="numeric" autocomplete="tel" placeholder="Exemple : 237690000000">
<button id="go">Obtenir le code de liaison</button>
</section>
<p id="e" class="err" role="alert"></p>
<section id="r" aria-live="polite"></section>
<hr>
<h2>Avant de continuer</h2>
<ul><li>Ghost est ajouté à ton compte comme un appareil lié : il peut lire et envoyer des messages en ton nom. Utilise uniquement ton propre numéro.</li>
<li>Par défaut, Ghost ne répond qu’à toi. Pour l’activer dans une discussion, écris !G on. Pour lui parler, écris !me suivi de ta question.</li>
<li>Tu peux te déconnecter depuis cette page, ou depuis WhatsApp, rubrique Appareils connectés.</li></ul>
<script>
const $=i=>document.getElementById(i);let poll;
const S=()=>{try{return JSON.parse(localStorage.getItem('ghost')||'null')}catch(e){return null}};
async function api(p,b){try{const r=await fetch(p,b?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}:{});return{ok:r.ok,d:await r.json()}}catch(e){return{ok:false,d:{error:'Connexion au service impossible. Réessaie dans un instant.'}}}}
function reset(){clearInterval(poll);$('r').innerHTML='';$('form').style.display='block';$('go').disabled=false}
function show(id){clearInterval(poll);const t0=Date.now();
const tick=async()=>{const{d}=await api('/api/status?id='+id);const r=$('r');
if(d.status==='starting'||d.status==='reconnecting'){r.innerHTML='<p>Préparation de la session. Cela peut prendre jusqu’à une minute.</p>'}
else if(d.status==='waiting_code'){r.innerHTML='<p>Sur ton téléphone, ouvre WhatsApp, Appareils connectés, Connecter un appareil, puis Associer avec le numéro de téléphone. Saisis ce code :</p><div class="code" id="c">'+d.code+'</div><p>Le code expire au bout de quelques minutes. Cette page se met à jour toute seule.</p>'}
else if(d.status==='connected'){clearInterval(poll);$('form').style.display='none';r.innerHTML='<p class="ok">Connecté. Ghost est actif sur ton compte.</p><p>Dans n’importe quelle discussion, écris !menu pour voir les commandes, ou !me suivi de ta question.</p><button class="alt" id="u">Me déconnecter</button>';$('u').onclick=unlink}
else if(d.status==='error'){clearInterval(poll);reset();$('e').textContent=d.error||'Une erreur est survenue.'}
else if(d.status==='none'){clearInterval(poll);reset()}
if(Date.now()-t0>600000){clearInterval(poll);reset();$('e').textContent='Délai dépassé. Recommence.'}};
tick();poll=setInterval(tick,3000)}
async function unlink(){const s=S();if(!s)return;const{ok,d}=await api('/api/unlink',s);if(ok){localStorage.removeItem('ghost');reset()}else $('e').textContent=d.error}
$('go').onclick=async()=>{$('e').textContent='';$('go').disabled=true;$('r').innerHTML='<p>Envoi de la demande.</p>';
const{ok,d}=await api('/api/link',{number:$('n').value});
if(!ok){reset();return $('e').textContent=d.error||'Erreur.'}
localStorage.setItem('ghost',JSON.stringify({id:d.id,key:d.key}));$('form').style.display='none';show(d.id)};
const s=S();if(s){$('form').style.display='none';show(s.id)}
</script></main></body></html>`;
