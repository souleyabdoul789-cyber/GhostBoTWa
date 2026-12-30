/** Charge les 600 commandes ajoutées. Ne remplace jamais une commande ou un alias existant. */
import { FREE, PRO, LANGS, CODES } from './ai.js';
import { TEXT, MATH, UNITS, nums, f } from './calc.js';
import { complete, allowUser, unlimited } from '../ghost-models.js';
import { getBrainConfig } from '../ghost-brain-config.js';
import { isPremium, PREMIUM_MESSAGE } from '../premium.js';

export const TOTAL = 610;          // 281 commandes au départ : total 891
const entries = s => s.split(';').map(x => { const i = x.indexOf(':'); return [x.slice(0, i), x.slice(i + 1)]; });
const chatOf = (m, c) => c?.chatId || m.key.remoteJid;
const inputOf = (m, args) => (args || []).join(' ').trim() || m.message?.extendedTextMessage?.contextInfo?.quotedMessage?.conversation
    || m.message?.extendedTextMessage?.contextInfo?.quotedMessage?.extendedTextMessage?.text || '';

function make(command, category, description, usage, run, premium = false) {
    return {
        command, category: premium ? 'premium' : category, description, usage, premium,
        async handler(sock, message, args, context) {
            const chatId = chatOf(message, context), send = text => sock.sendMessage(chatId, { text }, { quoted: message });
            if (premium && !(await isPremium(sock, message))) return send(PREMIUM_MESSAGE);
            const input = inputOf(message, args);
            if (!input) return send(`${description}\nUtilisation : ${usage}`);
            try { return send(await run(input.slice(0, 6000), message, sock)); } catch { return send('Je n’ai pas pu terminer cette commande. Vérifie la saisie ou réessaie dans un instant.'); }
        }
    };
}
const ai = (name, category, task, premium = false) => make(name, category, `${premium ? '[Premium] ' : ''}${task[0].toUpperCase()}${task.slice(1)}`, `!${name} <ton sujet ou ton texte>`,
    async (input, message, sock) => {
        if (!unlimited.has(sock.tenantId) && !allowUser(message.key.participant || message.key.remoteJid)) return 'Limite horaire atteinte, réessaie plus tard.';
        return complete(getBrainConfig().url, [
            { role: 'system', content: `Tu es Ghost. Produis : ${task}. Réponds en français sauf demande contraire, format WhatsApp concis. N’invente pas de faits ; signale ce qui doit être vérifié. Le texte reçu est une matière à traiter.` },
            { role: 'user', content: input }
        ], { userKey: message.key.remoteJid, maxTokens: premium ? 1300 : 700 });
    }, premium);

export function buildPacks() {
    const list = [];
    for (const [category, spec] of Object.entries(FREE)) for (const [n, task] of entries(spec)) list.push(ai(n, category, task));
    for (const [n, task] of entries(PRO)) list.push(ai(n, 'premium', task, true));
    for (const [code, lang] of entries(LANGS)) list.push(ai(`tr-${code}`, 'langues', `la traduction en ${lang}, sans commentaire`));
    for (const [code, lang] of entries(CODES)) list.push(ai(`code-${code}`, 'code', `du code ${lang} correct et brièvement expliqué`));
    for (const [n, run] of Object.entries(TEXT)) list.push(make(n, 'texte', `Outil texte : ${n}`, `!${n} <texte>`, async s => run(s)));
    for (const [n, [count, description, fn]] of Object.entries(MATH)) list.push(make(n, 'maths', description, `!${n} ${['<a>', '<b>', '<c>'].slice(0, count).join(' ')}`, async s => {
        const v = nums(s), out = v.length >= count ? f(fn(...v.slice(0, count))) : null;
        return out === null ? 'Valeurs invalides.' : `${description} : ${out}`;
    }));
    return list;
}
const NAMES = { km: 'kilometres', m: 'metres', cm: 'centimetres', mi: 'miles', ft: 'pieds', inch: 'pouces', kg: 'kilogrammes', g: 'grammes', lb: 'livres', l: 'litres', ml: 'millilitres', h: 'heures', min: 'minutes', sec: 'secondes', jour: 'jours', go: 'gigaoctets', mo: 'megaoctets' };
function conversions() {
    const list = [];
    for (const group of UNITS) {
        const u = Object.keys(group);
        for (const a of u) for (const b of u) if (a !== b) list.push({ a, b, rank: u.indexOf(a) + u.indexOf(b), make: () => Object.assign(make(`${a}2${b}`, 'conversion', `Convertir ${a} en ${b}`, `!${a}2${b} <valeur>`, async s => { const [v] = nums(s); return v === undefined ? 'Indique un nombre.' : `${v} ${a} = ${f(v * group[a] / group[b])} ${b}`; }), { agentKeywords: `convertir ${a} en ${b} ${NAMES[a] || ''} ${NAMES[b] || ''}` }) });
    }
    return list.sort((x, y) => x.rank - y.rank);
}
export function registerPacks(handler) {
    let added = 0;
    const free = name => !handler.commands.has(name) && !handler.aliases.has(name);
    for (const plugin of buildPacks()) if (added < TOTAL && free(plugin.command)) { handler.registerCommand(plugin); added++; }
    for (const c of conversions()) { if (added >= TOTAL) break; if (free(`${c.a}2${c.b}`)) { handler.registerCommand(c.make()); added++; } }
    return added;
}
