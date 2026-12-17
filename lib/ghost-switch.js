/** Interrupteur de Ghost : éteint = il écoute et mémorise, mais ne répond plus. */
import fs from 'fs';
import path from 'path';

const FILE = path.join(process.cwd(), 'data', 'ghost-state.json');
let state = { all: true, chats: {} };
try { state = { all: true, chats: {}, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) }; } catch { /* premier démarrage */ }

function save() {
    try {
        fs.mkdirSync(path.dirname(FILE), { recursive: true });
        fs.writeFileSync(FILE, JSON.stringify(state), { mode: 0o600 });
    } catch (e) { console.warn('[Ghost] état non sauvegardé :', e.message); }
}

state.t = state.t || {};
const ns = tenant => tenant ? (state.t[tenant] = state.t[tenant] || { all: false, chats: {} }) : state;

export function isOn(chatId, tenant = '') {
    const n = ns(tenant);
    return n.chats[chatId] !== undefined ? n.chats[chatId] : n.all !== false;
}
export function setSwitch(on, chatId, scope = 'chat', tenant = '') {
    const n = ns(tenant);
    if (scope === 'all') { n.all = on; n.chats = {}; } else n.chats[chatId] = on;
    save();
}
export const describe = (chatId, tenant = '') => {
    const n = ns(tenant);
    return n.chats[chatId] !== undefined ? (n.chats[chatId] ? 'actif ici' : 'éteint ici') : (n.all !== false ? 'actif' : 'éteint (sauf là où tu fais !G on)');
};

const OFF = /(?:^|\s)(?:g\s+off|ghost\s+off|tais[- ]toi|ferme[- ]la|(?:ne\s+)?r[eé]ponds?\s+(?:plus|pas)|arr[eê]te\s+de\s+(?:r[eé]pondre|parler)|[eé]teins[- ]toi|d[eé]sactive[- ]toi|mets[- ]toi\s+(?:en\s+veille|hors\s+ligne)|en\s+veille)(?=$|[\s,.!?])/i;
const ON = /(?:^|\s)(?:g\s+on|ghost\s+on|r[eé]veille[- ]toi|reprends?(?:\s+la\s+parole)?|active[- ]toi|allume[- ]toi|tu\s+peux\s+(?:parler|r[eé]pondre)|r[eé]ponds\s+(?:de\s+nouveau|encore))(?=$|[\s,.!?])/i;

/** Renvoie { on, scope, direct } ou null. direct = forme « G on / G off » sans besoin d'appeler Ghost. */
export function parseSwitch(text) {
    const t = String(text || '').replace(/[’]/g, "'").replace(/^[.!/]+/, '').trim();
    if (t.length > 80) return null;
    const on = ON.test(` ${t}`);
    const off = OFF.test(` ${t}`);
    if (on === off) return null;
    return { on, scope: /\b(partout|tout|all|global|everywhere)\b/i.test(t) ? 'all' : 'chat', direct: /^(?:g|ghost)\s+(?:on|off)\b/i.test(t) };
}
