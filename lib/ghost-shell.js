/** Terminal Termux de Ghost : ordres envoyés au téléphone par le pont chiffré (lib/ghost-bridge.js). */
import os from 'os';
import path from 'path';
import * as bridge from './ghost-bridge.js';

const HOME = '/data/data/com.termux/files/home';
export const shellEnabled = sock => Boolean(bridge.numberOf(sock));
export const isLinked = sock => bridge.online(bridge.numberOf(sock));
export const linkSummary = sock => bridge.summary(bridge.numberOf(sock));
export const memory = sock => bridge.memoryOf(bridge.numberOf(sock));
const journal = [];
export function log(entry) { journal.push({ t: new Date().toISOString(), ...entry }); if (journal.length > 200) journal.shift(); }
export const recentLog = (n = 10) => journal.slice(-n);

// ---------- masquage des secrets dans ce que le modèle voit ----------
const SECRET_ENV = ['GROQ_API_KEY', 'GROQ_API_KEY_2', 'GROQ_API_KEY_3', 'GROQ_API_KEY_4', 'GROQ_API_KEY_5', 'MONGO_URL', 'POSTGRES_URL', 'MYSQL_URL', 'DB_URL', 'WEB_TOKEN', 'SESSION_ID'];
export function redact(text) {
    let t = String(text);
    for (const k of SECRET_ENV) { const v = process.env[k]; if (v && v.length > 6) t = t.split(v).join('[masqué]'); }
    return t.replace(/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, '[clé privée masquée]')
        .replace(/\b(gsk_|sk-|ghp_|gho_|ghs_|github_pat_|glpat-|xox[bap]-|AKIA)[A-Za-z0-9_-]{12,}/g, '[jeton masqué]')
        .replace(/((?:api[_-]?key|token|secret|passw(?:or)?d)\s*[=:]\s*)\S+/gi, '$1[masqué]')
        .replace(/(postgres(?:ql)?|mongodb(?:\+srv)?|mysql):\/\/\S+/gi, '$1://[masqué]');
}

// ---------- seuls refus : ce qui détruirait tout ----------
function words(seg) { return [...seg.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map(m => m[1] ?? m[2] ?? m[3]); }
function segments(cmd) {
    const out = []; let cur = '', q = null;
    for (let i = 0; i < cmd.length; i++) {
        const c = cmd[i], n = cmd[i + 1];
        if (q) { cur += c; if (c === q) q = null; continue; }
        if (c === "'" || c === '"') { q = c; cur += c; continue; }
        if (c === '\\') { cur += c + (n || ''); i++; continue; }
        if ((c === '&' && n === '&') || (c === '|' && n === '|')) { out.push(cur); cur = ''; i++; continue; }
        if (c === ';' || c === '|' || c === '\n' || c === '&') { if (c === '&' && (cmd[i - 1] === '>' || n === '>')) { cur += c; continue; } out.push(cur); cur = ''; continue; }
        cur += c;
    }
    out.push(cur);
    return out.map(s => s.trim()).filter(Boolean);
}
const ROOTS = new Set(['/', '/*', '/data', '/data/data', '/storage', '/sdcard', '/storage/emulated', '/storage/emulated/0', '/system', '/vendor', '/proc', '/dev', '/data/data/com.termux', '/data/data/com.termux/files', '/data/data/com.termux/files/usr']);
const norm = (p, base = HOME) => { const r = path.resolve(base, String(p).replace(/^~(?=$|\/)/, HOME).replace(/\$\{?HOME\}?/g, HOME).replace(/\$\{?PREFIX\}?/g, process.env.PREFIX || '/data/data/com.termux/files/usr')); return r.replace(/\/+$/, '') || '/'; };
const isWholeDevice = p => { const r = norm(p.replace(/\/\*+$/, '')); return ROOTS.has(r) || r === HOME || r === path.dirname(HOME); };

export function hardBlock(command) {
    const cmd = String(command || '').trim();
    if (!cmd) return 'commande vide';
    if (/:\s*\(\s*\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;\s*:/.test(cmd)) return 'bombe logique (fork bomb)';
    let cwd = HOME;
    for (const seg of segments(cmd)) {
        const w = words(seg), name = path.basename(w[0] || ''), args = w.slice(1);
        const flags = args.filter(a => a.startsWith('-')).join(' '), targets = args.filter(a => !a.startsWith('-'));
        if (name === 'cd') { cwd = norm(targets[0] || HOME, cwd); continue; }
        if (name === 'rm' && (/(^| )-[a-zA-Z]*[rR]|--recursive|--no-preserve-root/.test(flags))) {
            if (/--no-preserve-root/.test(flags)) return 'suppression de la racine';
            for (const t of targets) {
                if (isWholeDevice(t)) return `suppression de tout (${t})`;
                if (/^(\.\/)?\*+$|^\.\*$/.test(t) && (cwd === HOME || ROOTS.has(cwd) || cwd === path.dirname(HOME))) return 'suppression de tout le contenu du dossier personnel';
            }
        }
        if (name === 'dd' && /\bof=\/dev\//.test(seg)) return 'écriture brute sur un disque';
        if (/^mkfs/.test(name) || name === 'fdisk' || name === 'termux-reset') return `${name} détruirait les données`;
        if (/>\s*\/dev\/(sd|mmcblk|block|nvme)/.test(seg)) return 'écriture brute sur un disque';
        if ((name === 'chmod' || name === 'chown') && /-\w*R/.test(flags) && targets.slice(1).some(isWholeDevice)) return 'permissions cassées sur tout le téléphone';
        if (name === 'find' && /-delete/.test(seg) && targets.some(isWholeDevice)) return 'suppression de tout par find';
        if (name === 'mv' && targets.length && isWholeDevice(targets[0])) return 'déplacement de tout le dossier personnel';
    }
    return null;
}

// ---------- exécution ----------
const NAME = /^[a-z0-9_-]{1,24}$/;
const fmt = (cmd, r) => `Terminal : \`${cmd.slice(0, 200)}\`\nCode de sortie ${r.code}${r.timedOut ? ' (délai dépassé, arrêtée)' : ''}\n\`\`\`${r.output.trim() || '(aucune sortie)'}\`\`\``;
const q = s => `'${String(s).replace(/'/g, `'\\''`)}'`;

export async function request({ action = 'run', command, name, timeout }, sock) {
    const number = bridge.numberOf(sock);
    if (!number) return { status: 'failed', reason: 'Terminal non autorisé pour ce numéro.' };
    if (!bridge.online(number)) return { status: 'failed', reason: 'Téléphone hors ligne. La personne doit ouvrir Termux et lancer : ghost (puis !tmx --cn <jeton> la première fois).' };
    if (!(await bridge.quota(number)).left) return { status: 'failed', reason: 'Quota de test épuisé. Il n’est pas renouvelable.' };
    const exec = async (cmd, t) => { if (!(await bridge.consume(number))) return { code: -1, timedOut: false, output: 'Quota de test épuisé.' }; const r = await bridge.exec(number, cmd, t); return { code: r.code, timedOut: r.timedOut, output: redact(r.raw).slice(-3500) }; };
    const ms = Math.min(600, Math.max(5, Number(timeout) || 120)) * 1000;
    if (action === 'list') { const r = await exec('tmux ls 2>&1 | grep "^gh-" || echo "aucune tâche en arrière-plan"', 15000); return { status: 'done', code: r.code, output: r.output, text: r.output.trim() }; }
    if (action === 'logs' || action === 'stop') {
        if (!NAME.test(String(name || ''))) return { status: 'failed', reason: 'nom de tâche invalide' };
        const r = await exec(action === 'stop' ? `tmux kill-session -t gh-${name} 2>&1 && echo arrêtée` : `tail -n 60 ~/.ghost/logs/${name}.log 2>&1`, 20000);
        log({ event: action, name }); return { status: 'done', code: r.code, output: r.output, text: r.output.trim() };
    }
    const cmd = String(command || '').trim();
    const blocked = hardBlock(cmd);
    if (blocked) { log({ event: 'bloquée', command: cmd.slice(0, 300), reason: blocked }); return { status: 'blocked', reason: `Refusé : ${blocked}. C'est le seul genre d'ordre que je n'exécute pas, tout le reste est permis.` }; }
    let toRun = cmd;
    if (action === 'bg') {
        if (!NAME.test(String(name || ''))) return { status: 'failed', reason: 'donne un nom court à la tâche (lettres, chiffres, - et _)' };
        toRun = `command -v tmux >/dev/null || { echo "tmux absent : pkg install tmux -y"; exit 1; }; mkdir -p ~/.ghost/logs; tmux kill-session -t gh-${name} 2>/dev/null; tmux new-session -d -s gh-${name} ${q(`(${cmd}) 2>&1 | tee -a ~/.ghost/logs/${name}.log`)} && echo "lancé en arrière-plan : gh-${name} (journal : ~/.ghost/logs/${name}.log)"`;
    }
    const r = await exec(toRun, action === 'bg' ? 30000 : ms);
    log({ event: 'exécutée', command: cmd.slice(0, 300), code: r.code });
    return { status: 'done', code: r.code, output: r.output, text: fmt(cmd, r) };
}
