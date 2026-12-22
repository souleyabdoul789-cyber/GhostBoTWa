/**
 * Terminal Termux pour Ghost (version locale uniquement).
 * Sécurité : propriétaire seul, analyse de chaque commande (libre / à confirmer / bloquée),
 * confirmation tapée par la personne, dossier de travail dédié, environnement épuré, sortie masquée, journal.
 */
import { spawn } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';

export const WORKSPACE = process.env.GHOST_WORKSPACE || path.join(os.homedir(), 'ghost-workspace');
const BOT_DIR = process.cwd();
const JOURNAL = path.join(BOT_DIR, 'data', 'ghost-shell.log');
const isTermux = /com\.termux/.test(process.env.PREFIX || '');
export const shellEnabled = sock => !sock?.tenantId && process.env.PUBLIC_MODE !== 'true' && process.env.GHOST_SHELL !== 'off' && (isTermux || process.env.GHOST_SHELL === 'on');

// ---------- chemins ----------
const expand = (p, cwd) => path.resolve(cwd, String(p).replace(/^~(?=$|\/)/, os.homedir()));
const inside = (p, root) => p === root || p.startsWith(root + path.sep);
const SECRET = /(^|\/)(\.env(\.[\w-]+)?|\.ssh|\.gnupg|\.netrc|\.npmrc|\.git-credentials|\.bash_history|\.termux|id_(rsa|ed25519|ecdsa)[\w.]*|[\w.-]*\.(pem|key|p12)|creds\.json|auth_info\w*|session|ghost-shell\.log)(\/|$)/i;
function pathProblem(p, cwd, { write }) {
    const r = expand(p, cwd);
    if (SECRET.test(r)) return `accès à un fichier sensible (${path.basename(r)})`;
    if (inside(r, BOT_DIR) && !inside(r, WORKSPACE)) return 'accès au dossier du bot';
    if (write && !inside(r, WORKSPACE)) return `écriture hors du dossier de travail (${WORKSPACE})`;
    if (write && r === WORKSPACE) return 'suppression ou modification de la racine du dossier de travail';
    return null;
}

// ---------- découpage de la commande ----------
function split(cmd) {
    const segs = []; let cur = '', q = null;
    for (let i = 0; i < cmd.length; i++) {
        const c = cmd[i], n = cmd[i + 1];
        if (q) { cur += c; if (c === q) q = null; else if (q === '"' && (c === '`' || (c === '$' && (n === '(' || n === '{')))) return { danger: 'sous-commande cachée' }; continue; }
        if (c === "'" || c === '"') { q = c; cur += c; continue; }
        if (c === '`' || (c === '$' && (n === '(' || n === '{'))) return { danger: 'sous-commande cachée' };
        if (c === '\\') { cur += c + (n || ''); i++; continue; }
        if ((c === '&' && n === '&') || (c === '|' && n === '|')) { segs.push(cur); cur = ''; i++; continue; }
        if (c === '&') { if (cmd[i - 1] === '>' || n === '>') { cur += c; continue; } return { danger: 'processus en arrière-plan (utilise le mode tmux)' }; }
        if (c === ';' || c === '|' || c === '\n' || c === '\r') { segs.push(cur); cur = ''; continue; }
        cur += c;
    }
    if (q) return { danger: 'guillemet non fermé' };
    segs.push(cur);
    return { segs: segs.map(s => s.trim()).filter(Boolean) };
}
const words = seg => [...seg.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map(m => m[1] ?? m[2] ?? m[3]);

const BLOCK_CMD = new Set(['su', 'sudo', 'tsu', 'doas', 'dd', 'mkfs', 'fdisk', 'mount', 'umount', 'reboot', 'shutdown', 'poweroff', 'halt', 'killall', 'pkill', 'crontab', 'env', 'printenv', 'export', 'unset', 'alias', 'chsh', 'passwd', 'ssh', 'scp', 'sftp', 'ssh-keygen', 'ssh-add', 'nc', 'ncat', 'netcat', 'socat', 'telnet', 'sshd', 'termux-chroot', 'proot', 'proot-distro', 'login']);
const SENSITIVE_TERMUX = /^termux-(sms-\w+|contact-list|call-log|telephony-\w+|camera-\w+|location|microphone-record|clipboard-\w+|fingerprint|wifi-\w+|share|wallpaper|torch|job-scheduler|dialog|storage-get|saf-\w+|usb)$/;
const WRITE_CMD = new Set(['rm', 'rmdir', 'mv', 'cp', 'chmod', 'chown', 'ln', 'truncate', 'shred', 'mkdir', 'touch', 'tee', 'install']);
const SAFE_CMD = new Set(['pwd', 'date', 'uptime', 'whoami', 'id', 'uname', 'hostname', 'df', 'free', 'nproc', 'termux-info', 'termux-battery-status', 'which', 'type', 'ls', 'cat', 'head', 'tail', 'wc', 'stat', 'du', 'file', 'tree', 'echo', 'printf', 'grep', 'sort', 'uniq', 'basename', 'dirname', 'realpath', 'ps', 'top']);
const SAFE_EXACT = /^(node (-v|--version)|npm (-v|--version)|python3? (--version|-V)|git (--version|status|log|diff|branch|remote -v|show)( [^|]*)?|pkg list-installed|pkg list-all|tmux ls|tmux list-sessions)$/;
const READ_ROOTS = [WORKSPACE, os.homedir(), process.env.PREFIX, '/proc', '/sys/class/power_supply'].filter(Boolean);
const RC_FILES = /(\.bashrc|\.bash_profile|\.profile|\.zshrc|\.zprofile|\/usr\/etc\/(bash|profile)|termux\.properties)/;

export function analyze(command) {
    const cmd = String(command || '').trim();
    if (!cmd) return { level: 'blocked', reason: 'commande vide' };
    if (cmd.length > 1500) return { level: 'blocked', reason: 'commande trop longue' };
    const parsed = split(cmd);
    if (parsed.danger) return { level: 'blocked', reason: parsed.danger };
    let cwd = WORKSPACE, level = 'safe';
    for (const seg of parsed.segs) {
        const w = words(seg);
        const bare = w.filter(x => !x.startsWith('-'));
        const name = path.basename(w[0] || '');
        const bad = reason => ({ level: 'blocked', reason: `${reason} dans « ${seg.slice(0, 60)} »` });
        if (BLOCK_CMD.has(name)) return bad(`commande interdite (${name})`);
        if (SENSITIVE_TERMUX.test(name)) return bad(`accès sensible au téléphone (${name})`);
        if (/^(ba|z|da|k)?sh$/.test(name) && !w.slice(1).some(x => /^-[a-z]*c$/.test(x) || !x.startsWith('-'))) return bad('exécution d\'un script reçu sur l\'entrée');
        if (/(curl|wget)\b/.test(seg) && /\|/.test(cmd) && /\|\s*(sudo\s+)?(ba|z)?sh\b/.test(cmd)) return bad('téléchargement exécuté directement');
        if (RC_FILES.test(seg)) return bad('modification du démarrage du shell');
        if (/\b(chmod|chown)\b.*\s-R\b/.test(seg) || /\bchmod\s+(-\w+\s+)?[0-7]*777\b/.test(seg)) { if (!bare.slice(1).every(p => !pathProblem(p, cwd, { write: true }))) return bad('permissions étendues'); }
        // redirections : seulement vers le dossier de travail
        for (const m of seg.matchAll(/(?:^|[^\d&>])>{1,2}\s*([^\s&|<>]+)/g)) { const pb = pathProblem(m[1], cwd, { write: true }); if (pb) return bad(pb); level = 'normal'; }
        for (const m of seg.matchAll(/<\s*([^\s&|<>]+)/g)) { const pb = pathProblem(m[1], cwd, { write: false }); if (pb) return bad(pb); if (!READ_ROOTS.some(r => inside(expand(m[1], cwd), r))) level = 'normal'; }
        if (name === 'cd') {
            const target = w[1] || os.homedir(); const pb = pathProblem(target, cwd, { write: true });
            if (pb) return bad(`déplacement interdit (${pb})`);
            cwd = expand(target, cwd); continue;
        }
        const looksPath = x => /^(~|\/|\.\.)/.test(x) || x.includes('/') || x === '.' || x === '..' || /^\*+$/.test(x);
        for (const p of bare.slice(1)) {
            const pb = pathProblem(p, cwd, { write: WRITE_CMD.has(name) }); if (pb) return bad(pb);
            if (looksPath(p) && !READ_ROOTS.some(r => inside(expand(p, cwd), r))) level = 'normal';   // lecture hors des zones habituelles : confirmation
        }
        if (WRITE_CMD.has(name) && bare.length > 1 && bare.slice(1).some(p => !looksPath(p) && expand(p, cwd) === WORKSPACE)) return bad('modification de la racine du dossier de travail');
        const readOnly = (SAFE_CMD.has(name) && !(name === 'tee')) || SAFE_EXACT.test(seg) || (name === 'find' && !/-(exec|execdir|ok|delete|fprint)/.test(seg));
        if (!readOnly || (name === 'top' && !/-n\s*1/.test(seg))) level = 'normal';
    }
    return { level, reason: level === 'safe' ? 'lecture seule' : 'modifie ou installe : confirmation requise' };
}

// ---------- exécution ----------
const SECRET_ENV = ['GROQ_API_KEY', 'GROQ_API_KEY_2', 'GROQ_API_KEY_3', 'GROQ_API_KEY_4', 'GROQ_API_KEY_5', 'MONGO_URL', 'POSTGRES_URL', 'MYSQL_URL', 'DB_URL', 'WEB_TOKEN', 'SESSION_ID'];
export function redact(text) {
    let t = String(text);
    for (const k of SECRET_ENV) { const v = process.env[k]; if (v && v.length > 6) t = t.split(v).join('[masqué]'); }
    return t.replace(/gsk_[A-Za-z0-9]{16,}/g, '[clé masquée]').replace(/\bsk-[A-Za-z0-9_-]{16,}/g, '[clé masquée]').replace(/((?:api[_-]?key|token|secret|passw(?:or)?d)\s*[=:]\s*)\S+/gi, '$1[masqué]').replace(/(postgres(?:ql)?|mongodb(?:\+srv)?|mysql):\/\/\S+/gi, '$1://[masqué]');
}
const cleanEnv = () => ({ PATH: process.env.PATH, HOME: os.homedir(), PREFIX: process.env.PREFIX || '', LANG: 'C.UTF-8', TERM: 'dumb', TMPDIR: process.env.TMPDIR || os.tmpdir(), SHELL: process.env.SHELL || 'sh', USER: process.env.USER || '' });

export function runCommand(cmd, { cwd = WORKSPACE, timeout = 60000 } = {}) {
    fs.mkdirSync(cwd, { recursive: true });
    return new Promise(resolve => {
        let out = '', done = false, timedOut = false;
        const child = spawn(process.env.SHELL && fs.existsSync(process.env.SHELL) ? process.env.SHELL : 'sh', ['-c', cmd], { cwd, env: cleanEnv(), detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
        const add = d => { out += d; if (out.length > 60000) out = out.slice(-30000); };
        child.stdout.on('data', add); child.stderr.on('data', add);
        const killer = setTimeout(() => { timedOut = true; try { process.kill(-child.pid, 'SIGKILL'); } catch { /* terminé */ } }, timeout);
        const finish = code => { if (done) return; done = true; clearTimeout(killer); resolve({ code, timedOut, output: redact(out).slice(-3500) }); };
        child.on('close', finish); child.on('error', e => { out += e.message; finish(-1); });
    });
}

// ---------- journal, session, confirmation ----------
const journal = [];
export function log(entry) {
    const line = { t: new Date().toISOString(), ...entry }; journal.push(line); if (journal.length > 200) journal.shift();
    try { fs.mkdirSync(path.dirname(JOURNAL), { recursive: true }); fs.appendFile(JOURNAL, JSON.stringify(line) + '\n', { mode: 0o600 }, () => {}); } catch { /* journal facultatif */ }
}
export const recentLog = (n = 10) => journal.slice(-n);
let sessionUntil = 0;
export const startSession = minutes => { sessionUntil = Date.now() + Math.min(120, Math.max(1, minutes)) * 60000; log({ event: 'session', minutes }); return sessionUntil; };
export const stopSession = () => { sessionUntil = 0; log({ event: 'session-fin' }); };
export const sessionLeft = () => Math.max(0, Math.ceil((sessionUntil - Date.now()) / 60000));

const pending = new Map();      // discussion -> demande en attente
const NAME = /^[a-z0-9_-]{1,20}$/;
const tmuxWrap = (name, cmd) => `command -v tmux >/dev/null || { echo "tmux n'est pas installé : pkg install tmux"; exit 1; }; mkdir -p logs; tmux kill-session -t gh-${name} 2>/dev/null; tmux new-session -d -s gh-${name} ${JSON.stringify(`(${cmd}) 2>&1 | tee -a logs/${name}.log`)} && echo "lancé en arrière-plan : gh-${name}"`;

const fmt = (cmd, r) => `Terminal : \`${cmd.slice(0, 200)}\`\nCode de sortie ${r.code}${r.timedOut ? ' (délai dépassé, arrêtée)' : ''}\n\`\`\`${r.output.trim() || '(aucune sortie)'}\`\`\``;

/** Point d'entrée unique : renvoie { status: done|confirmation_required|blocked|failed, ... } */
export async function request({ chatId, action = 'run', command, name, why = '' }) {
    if (action === 'logs' || action === 'stop' || action === 'list') {
        if (action === 'list') { const r = await runCommand('tmux ls 2>&1 | grep "^gh-" || echo "aucune tâche en arrière-plan"', { timeout: 10000 }); return { status: 'done', text: r.output.trim(), output: r.output }; }
        if (!NAME.test(String(name || ''))) return { status: 'failed', reason: 'nom de tâche invalide' };
        if (action === 'stop') { const r = await runCommand(`tmux kill-session -t gh-${name} 2>&1 && echo arrêtée`, { timeout: 10000 }); log({ event: 'stop', name }); return { status: 'done', text: r.output.trim(), output: r.output }; }
        const f = path.join(WORKSPACE, 'logs', `${name}.log`);
        const tail = fs.existsSync(f) ? redact(fs.readFileSync(f, 'utf8').split('\n').slice(-40).join('\n')).slice(-3000) : '(pas de journal)';
        return { status: 'done', text: tail, output: tail };
    }
    let cmd = String(command || '').trim();
    const verdict = analyze(cmd);
    if (verdict.level === 'blocked') { log({ event: 'bloquée', command: cmd.slice(0, 300), reason: verdict.reason }); return { status: 'blocked', reason: verdict.reason }; }
    let toRun = cmd;
    if (action === 'bg') { if (!NAME.test(String(name || ''))) return { status: 'failed', reason: 'donne un nom court à la tâche (lettres, chiffres, - et _)' }; toRun = tmuxWrap(name, cmd); }
    const free = verdict.level === 'safe' && action === 'run';
    if (!free && !sessionLeft()) {
        const code = String(crypto.randomInt(1000, 10000));
        pending.set(chatId, { code, cmd: toRun, shown: cmd, expires: Date.now() + 120000, why });
        log({ event: 'en attente', command: cmd.slice(0, 300) });
        return { status: 'confirmation_required', code, text: `*Commande à confirmer*\n\`${cmd.slice(0, 400)}\`${action === 'bg' ? `\n(en arrière-plan, tmux « ${name} »)` : ''}${why ? `\nPourquoi : ${why.slice(0, 160)}` : ''}\nDossier : ${WORKSPACE}\n\nRéponds *oui ${code}* pour l'exécuter, ou *non* pour annuler. Valable 2 minutes.` };
    }
    const r = await runCommand(toRun, { timeout: action === 'bg' ? 20000 : 60000 });
    log({ event: 'exécutée', command: cmd.slice(0, 300), code: r.code, session: Boolean(sessionLeft()) });
    return { status: 'done', code: r.code, output: r.output, text: fmt(cmd, r) };
}

/** Réponse « oui 1234 » / « non » de la personne. Renvoie null si le message ne concerne pas le terminal. */
export async function answer(chatId, text) {
    const p = pending.get(chatId);
    if (!p) return null;
    const t = String(text || '').trim();
    if (/^(non|annule|annuler|stop)\b/i.test(t)) { pending.delete(chatId); log({ event: 'annulée', command: p.shown.slice(0, 300) }); return { text: 'Commande annulée.' }; }
    const m = t.match(/^(?:oui|ok|confirme|yes)\s+(\d{4})$/i);
    if (!m) return null;
    if (Date.now() > p.expires) { pending.delete(chatId); return { text: 'La demande a expiré. Redemande-moi.' }; }
    if (m[1] !== p.code) return { text: 'Code incorrect. Relis le code affiché avec la commande.' };
    pending.delete(chatId);
    const r = await runCommand(p.cmd, { timeout: 60000 });
    log({ event: 'exécutée', command: p.shown.slice(0, 300), code: r.code });
    return { text: fmt(p.shown, r), ran: { command: p.shown, code: r.code, output: r.output } };
}
