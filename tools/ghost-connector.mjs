// Connecteur Ghost : va chercher les ordres, les exécute ici, garde la mémoire sur le téléphone.
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';

const GH = `${os.homedir()}/.ghost`, MEM = `${GH}/memoire.jsonl`;
const SERVERS = (process.env.GHOST_SERVERS || 'https://ghostbotwa.up.railway.app,https://ghostbotwa.onrender.com,https://ghostbotwa.apps.bot-hosting.cloud,http://ghostbotwa.wispbyte.app:9298').split(',');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const keyHex = sha(fs.readFileSync(`${GH}/token`, 'utf8').trim()), key = Buffer.from(keyHex, 'hex'), kid = sha(keyHex).slice(0, 32);
const seal = d => { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key, iv), b = Buffer.concat([c.update(JSON.stringify(d)), c.final()]); return Buffer.concat([iv, c.getAuthTag(), b]).toString('base64'); };
const open = x => { const b = Buffer.from(x, 'base64'), d = crypto.createDecipheriv('aes-256-gcm', key, b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()])); };
const read = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };

function memory() {
    const past = read(MEM).trim().split('\n').filter(Boolean).slice(-20).map(l => { const e = JSON.parse(l); return `${e.t.slice(0, 16)} [${e.code}] ${e.cmd.slice(0, 120)}`; }).join('\n');
    return `Notes :\n${read(`${GH}/notes.md`).slice(-1800)}\nDernières commandes :\n${past}`.slice(-4000);
}
const run = ({ id, cmd, timeout }) => new Promise(resolve => {
    let out = '', timedOut = false;
    const child = spawn('bash', ['-c', cmd], { cwd: os.homedir(), detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    const add = d => { out = (out + d).slice(-6000); };
    child.stdout.on('data', add); child.stderr.on('data', add);
    const kill = setTimeout(() => { timedOut = true; try { process.kill(-child.pid, 'SIGKILL'); } catch {} }, timeout || 120000);
    const done = code => { clearTimeout(kill); fs.appendFileSync(MEM, JSON.stringify({ t: new Date().toISOString(), cmd, code, out: out.slice(-300) }) + '\n'); resolve({ id, code, timedOut, out }); };
    child.on('error', e => { add(e.message); done(-1); });
    child.on('exit', code => setTimeout(() => done(code), 300));   // une tâche lancée avec & ne bloque pas
});

let at = 0, hello = true;
const seen = new Set(), wait = ms => new Promise(r => setTimeout(r, ms));
async function talk(results) {
    const msg = { ts: Date.now(), results };
    if (hello) msg.hello = { info: `${os.type()} ${os.arch()}, node ${process.version}`, memory: memory() };
    const r = await fetch(`${SERVERS[at]}/api/bridge/poll`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kid, box: seal(msg) }), signal: AbortSignal.timeout(45000) });
    if (!r.ok) throw new Error(`serveur ${r.status}`);
    const data = open((await r.json()).box);
    hello = data.needHello;
    for (const c of data.cmds) {
        if (seen.has(c.id) || Math.abs(Date.now() - data.ts) > 300000) continue;
        seen.add(c.id);
        console.log('>', c.cmd.slice(0, 100));
        run(c).then(deliver);
    }
}
// Le résultat part tout de suite, sans attendre la fin de l'appel en cours.
async function deliver(result) {
    for (let i = 0; i < 20; i++) { try { return await talk([result]); } catch { await wait(3000); } }
}
console.log('Connecteur Ghost démarré.');
let misses = 0;
for (;;) {
    try { await talk([]); misses = 0; }
    catch (e) {
        at = (at + 1) % SERVERS.length; hello = true;
        if (++misses % SERVERS.length === 0) { console.log('En attente du serveur :', e.message); await wait(15000); } else await wait(1000);
    }
}
