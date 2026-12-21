/** Moteur de quiz unique : niveaux, blitz, survie, scoring à la vitesse, classement durable, banque de questions IA. */
import fs from 'fs';
import path from 'path';
import store from './lightweight_store.js';
import { addEvent } from './ghost-friends.js';
import { getBrainConfig } from './ghost-brain-config.js';
import { complete } from './ghost-models.js';

export const THEMES = {
    anime:        { command: 'ghq',    file: 'anime_db.json',        label: 'Anime',            tag: 'anime' },
    culture:      { command: 'ghc',    file: 'culture_db.json',      label: 'Culture générale', tag: 'category' },
    darkmoon:     { command: 'drm',    file: 'darkmoon_db.json',     label: 'Dark Moon',        tag: 'theme' },
    naruto:       { command: 'naruto', file: 'naruto_db.json',       label: 'Naruto',           tag: 'anime' },
    onepiece:     { command: 'op',     file: 'onepiece_db.json',     label: 'One Piece',        tag: 'anime' },
    sololeveling: { command: 'slv',    file: 'sololeveling_db.json', label: 'Solo Leveling',    tag: 'anime' },
    bts:          { command: 'bts',    file: 'bts_db.json',          label: 'BTS',              tag: 'category' }
};
const LETTERS = ['A', 'B', 'C', 'D'];
const LEVELS = { facile: 'facile', moyen: 'moyen', normal: 'moyen', difficile: 'difficile', expert: 'difficile' };
const games = new Map(), cache = new Map(), banks = new Map();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const hasActiveQuiz = chatId => games.has(chatId);

/** Repère les questions « données » : bonne réponse nettement la plus longue, ou déjà dite dans la question. */
export function flag(q) {
    const lens = q.options.map(o => o.length), good = lens[q.answer], second = Math.max(...lens.filter((_, i) => i !== q.answer));
    q.lenBias = good > second * 1.1;
    const qn = norm(q.question);
    q.leak = (norm(q.options[q.answer]).match(/[a-z]{4,}/g) || []).some(w => qn.includes(w));
    q.clean = !q.lenBias && !q.leak;
    return q;
}
function load(themeId) {
    if (cache.has(themeId)) return cache.get(themeId);
    const theme = THEMES[themeId];
    const raw = JSON.parse(fs.readFileSync(path.join(process.cwd(), theme.file), 'utf8'));
    const valid = raw.filter(q => q && typeof q.question === 'string' && q.options && LETTERS.every(l => typeof q.options[l] === 'string' && q.options[l].trim()) && LETTERS.includes(String(q.answer).trim().toUpperCase()))
        .map(q => flag({ question: q.question.trim(), tag: q[theme.tag] || '', options: LETTERS.map(l => q.options[l].trim()), answer: LETTERS.indexOf(String(q.answer).trim().toUpperCase()) }));
    cache.set(themeId, valid);
    return valid;
}
async function bank(themeId) {
    if (!banks.has(themeId)) { try { banks.set(themeId, ((await store.getSetting('quizbank', themeId)) || []).map(flag)); } catch { banks.set(themeId, []); } }
    return banks.get(themeId);
}

/** Tire des questions sans répétition. facile : tout ; moyen : les questions « propres » d'abord ; difficile : seulement les propres. */
async function pick(themeId, count, level) {
    const all = [...load(themeId), ...(await bank(themeId))];
    const clean = all.filter(q => q.clean), rest = all.filter(q => !q.clean);
    const ordered = level === 'facile' ? shuffle([...all]) : level === 'difficile' ? [...shuffle(clean), ...shuffle(rest.filter(q => !(q.lenBias && q.leak)))] : [...shuffle(clean), ...shuffle(rest)];
    return ordered.slice(0, count).map(q => { const order = shuffle([0, 1, 2, 3]); return { ...q, options: order.map(i => q.options[i]), answer: order.indexOf(q.answer) }; });
}

/** Génère de nouvelles questions équilibrées avec l'IA, les valide, puis les range dans la banque du thème. */
export async function forge(themeId, n = 8, level = 'difficile') {
    const theme = THEMES[themeId];
    const raw = await complete(getBrainConfig().url, [
        { role: 'system', content: 'Tu es concepteur de quiz. Tu réponds uniquement avec un objet JSON valide.' },
        { role: 'user', content: `Crée ${n} questions de quiz de niveau ${level} sur le thème « ${theme.label} », en français. Format : {"questions":[{"question":"...","options":["...","...","...","..."],"answer":0,"tag":"..."}]}. Règles : une seule bonne réponse sûre et vérifiable ; 4 propositions de longueur et de style très proches ; aucune proposition ne répète le mot clé de la réponse déjà présent dans la question ; mauvaises réponses plausibles ; pas de questions ambiguës.` }
    ], { maxTokens: 1800, json: true });
    let items = [];
    try { items = JSON.parse(raw.replace(/^```json|```$/g, '')).questions || []; } catch { return { added: 0, rejected: n, reason: 'réponse illisible' }; }
    const known = new Set([...load(themeId), ...(await bank(themeId))].map(q => norm(q.question)));
    const good = [];
    for (const q of items) {
        const o = (q.options || []).map(x => String(x).trim());
        if (typeof q.question !== 'string' || o.length !== 4 || new Set(o.map(norm)).size !== 4 || !Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) continue;
        if (Math.max(...o.map(x => x.length)) > Math.min(...o.map(x => x.length)) * 1.5 + 4) continue;
        const item = flag({ question: q.question.trim(), tag: String(q.tag || '').slice(0, 40), options: o, answer: q.answer });
        if (!item.clean || known.has(norm(item.question))) continue;
        known.add(norm(item.question)); good.push({ question: item.question, tag: item.tag, options: item.options, answer: item.answer });
    }
    const all = [...(await bank(themeId)), ...good].slice(-400);
    banks.set(themeId, all.map(flag));
    await store.saveSetting('quizbank', themeId, all.map(({ question, tag, options, answer }) => ({ question, tag, options, answer })));
    return { added: good.length, rejected: items.length - good.length };
}

const say = (game, text) => game.sock.sendMessage(game.chatId, { text }).catch(e => console.warn('[Quiz]', e.message));
const nameOf = p => p.name || 'Joueur';
const alive = game => [...game.players.keys()].filter(j => !game.out.has(j));
const ranking = game => [...game.players.entries()].map(([jid, p]) => ({ jid, ...p, out: game.out.has(jid) }))
    .sort((a, b) => game.survival ? (a.out - b.out) || ((b.eliminated || 99) - (a.eliminated || 99)) || b.score - a.score : b.score - a.score || b.correct - a.correct);
const podium = (list, n = 3) => list.slice(0, n).map((p, i) => `${i + 1}. ${nameOf(p)} : ${p.score} pts`).join('\n');

async function ask(game) {
    if (games.get(game.chatId) !== game) return;
    const q = game.questions[game.index];
    game.phase = 'question'; game.answers = new Map(); game.startedAt = Date.now();
    const tag = q.tag ? ` · ${q.tag}` : '';
    await say(game, `*Question ${game.index + 1}/${game.questions.length}*${tag}\n\n${q.question}\n\n${q.options.map((o, i) => `*${LETTERS[i]}.* ${o}`).join('\n')}\n\n_Réponds par A, B, C ou D. ${game.seconds} secondes._`);
    game.startedAt = Date.now();
    game.timer = setTimeout(() => closeQuestion(game), game.seconds * 1000);
}

async function closeQuestion(game) {
    if (games.get(game.chatId) !== game || game.phase !== 'question') return;
    clearTimeout(game.timer);
    game.phase = 'between';
    const q = game.questions[game.index];
    const good = [...game.answers.values()].filter(a => a.correct).sort((a, b) => a.t - b.t);
    for (const [jid, p] of game.players) if (!game.answers.has(jid) || !game.answers.get(jid).correct) p.streak = 0;
    game.silent = game.answers.size === 0 ? game.silent + 1 : 0;
    let text = `*Réponse : ${LETTERS[q.answer]}. ${q.options[q.answer]}*\n`;
    text += good.length ? `Trouvé par : ${good.slice(0, 3).map(a => `${nameOf(a)} (+${a.points})`).join(', ')}` : 'Personne n\'a trouvé.';
    let over = game.index + 1 >= game.questions.length;
    if (game.survival) {
        const dropped = [];
        for (const [jid, p] of game.players) if (!game.out.has(jid) && !(game.answers.get(jid)?.correct)) { game.out.add(jid); p.eliminated = game.index + 1; dropped.push(nameOf(p)); }
        if (dropped.length) text += `\nÉliminé${dropped.length > 1 ? 's' : ''} : ${dropped.join(', ')}`;
        const left = alive(game).length;
        text += `\nEn course : ${left}`;
        if (left <= (game.players.size >= 2 ? 1 : 0)) over = true;
    }
    if (!over && (game.index + 1) % 5 === 0 && game.players.size && !game.survival) text += `\n\n*Classement provisoire*\n${podium(ranking(game))}`;
    await say(game, text);
    if (game.silent >= 2) { await say(game, '_Personne ne répond, la partie est arrêtée._'); return finish(game); }
    if (over) return finish(game);
    game.index++;
    await sleep(4000);
    ask(game);
}

async function finish(game) {
    if (games.get(game.chatId) !== game) return;
    clearTimeout(game.timer);
    games.delete(game.chatId);
    const list = ranking(game);
    if (!list.length) return say(game, '*Quiz terminé.* Aucun joueur cette fois.');
    const total = game.index + 1;
    const best = [...list].sort((a, b) => b.bestStreak - a.bestStreak)[0];
    const mode = `${game.survival ? 'Survie' : game.seconds <= 10 ? 'Blitz' : 'Classique'}, niveau ${game.level}`;
    let text = `*Résultats : ${THEMES[game.theme].label}*\n_${mode}_\n\n${list.slice(0, 5).map((p, i) => `${i + 1}. ${nameOf(p)} : ${p.score} pts (${p.correct}/${total})${game.survival ? (p.out ? ` · éliminé Q${p.eliminated}` : ' · survivant') : ''}`).join('\n')}`;
    if (best.bestStreak >= 3) text += `\n\nMeilleure série : ${nameOf(best)}, ${best.bestStreak} d'affilée.`;
    text += `\n\n_Classement général : !quizz top. Rejouer : !${THEMES[game.theme].command}_`;
    await say(game, text);
    const fk = jid => `${game.sock.tenantId ? `${game.sock.tenantId}|` : ''}${jid}`;
    addEvent(fk(list[0].jid), `a gagné le quiz ${THEMES[game.theme].label} (${game.survival ? 'survie' : mode}) avec ${list[0].score} points`);
    list.slice(1, 3).forEach(p => addEvent(fk(p.jid), `a joué le quiz ${THEMES[game.theme].label} (${p.score} points)`));
    try {
        const all = (await store.getSetting(game.scope, 'quiz_top')) || {};
        list.forEach((p, i) => { const e = all[p.jid] || { points: 0, wins: 0, games: 0 }; all[p.jid] = { name: nameOf(p), points: e.points + p.score, wins: e.wins + (i === 0 ? 1 : 0), games: e.games + 1 }; });
        await store.saveSetting(game.scope, 'quiz_top', all);
    } catch (e) { console.warn('[Quiz] classement non sauvegardé :', e.message); }
}

/** Appelé par le routeur de messages. Renvoie true si le message était une réponse au quiz. */
export async function handleQuizMessage(sock, message, { chatId, senderId, text }) {
    const game = games.get(chatId);
    if (!game || game.phase !== 'question') return false;
    const m = String(text || '').trim().match(/^([a-d1-4])\s*[).:!]?$/i);
    if (!m) return false;
    if (game.answers.has(senderId) || game.out.has(senderId)) return true;
    const choice = /\d/.test(m[1]) ? Number(m[1]) - 1 : LETTERS.indexOf(m[1].toUpperCase());
    const q = game.questions[game.index];
    const player = game.players.get(senderId) || { score: 0, correct: 0, streak: 0, bestStreak: 0 };
    player.name = message.pushName || player.name || 'Joueur';
    const elapsed = Date.now() - game.startedAt;
    const correct = choice === q.answer;
    let points = 0;
    if (correct) {
        points = 100 + Math.round(50 * Math.max(0, 1 - elapsed / (game.seconds * 1000))) + Math.min(50, player.streak * 10);
        player.score += points; player.correct++; player.streak++; player.bestStreak = Math.max(player.bestStreak, player.streak);
    } else player.streak = 0;
    game.players.set(senderId, player);
    game.answers.set(senderId, { name: player.name, correct, points, t: elapsed });
    try { await sock.sendMessage(chatId, { react: { text: '👍', key: message.key } }); } catch { /* sans importance */ }
    if (alive(game).every(j => game.answers.has(j))) setTimeout(() => closeQuestion(game), 1200);
    return true;
}

async function top(sock, chatId, scope) {
    const all = (await store.getSetting(scope, 'quiz_top').catch(() => null)) || {};
    const list = Object.values(all).sort((a, b) => b.points - a.points).slice(0, 10);
    return sock.sendMessage(chatId, { text: list.length ? `*Classement général*\n\n${list.map((p, i) => `${i + 1}. ${p.name} : ${p.points} pts, ${p.wins} victoire${p.wins > 1 ? 's' : ''}, ${p.games} partie${p.games > 1 ? 's' : ''}`).join('\n')}` : 'Aucune partie jouée ici pour le moment.' });
}

export async function runQuizCommand(sock, message, args, context, themeId) {
    const chatId = context.chatId || message.key.remoteJid;
    const scope = `${sock.tenantId ? `${sock.tenantId}|` : ''}${chatId}`;
    const reply = text => sock.sendMessage(chatId, { text }, { quoted: message });
    const sub = String(args[0] || '').toLowerCase();
    const game = games.get(chatId);
    if (sub === 'top' || sub === 'classement') return top(sock, chatId, scope);
    if (['stop', 'arret', 'arrêt'].includes(sub)) {
        if (!game) return reply('Aucune partie en cours.');
        if (!(context.senderIsOwnerOrSudo || context.isSenderAdmin || game.starter === context.senderId)) return reply('Seul celui qui a lancé la partie ou un admin peut l\'arrêter.');
        return finish(game);
    }
    if (sub === 'go') {
        if (!game || game.phase !== 'lobby') return reply('Aucune partie en attente de départ.');
        game.phase = 'starting'; clearTimeout(game.timer); return ask(game);
    }
    if (sub === 'forge') {
        if (!(context.senderIsOwnerOrSudo || message.key.fromMe) || (sock.tenantId && !sock.tenantIsOwner)) return reply('Réservé au propriétaire du serveur.');
        const t = THEMES[String(args[1] || '').toLowerCase()] ? String(args[1]).toLowerCase() : Object.keys(THEMES).find(k => THEMES[k].command === String(args[1] || '').toLowerCase());
        if (!t) return reply(`Utilisation : !quizz forge <thème> [nombre]\nThèmes : ${Object.keys(THEMES).join(', ')}`);
        await reply(`Génération de questions ${THEMES[t].label} en cours...`);
        try { const r = await forge(t, Math.min(10, Math.max(3, parseInt(args[2], 10) || 8))); return reply(`${r.added} question(s) ajoutée(s) à la banque ${THEMES[t].label}, ${r.rejected} rejetée(s) (trop faciles, doublons ou invalides).${r.added ? '\nElles sont générées par l\'IA : relis-les si tu veux un contrôle strict.' : ''}`); }
        catch (e) { return reply(`Génération impossible : ${e.message}`); }
    }
    if (game) return reply(`Une partie est déjà en cours (${THEMES[game.theme].label}). Pour l'arrêter : !quizz stop`);
    if (!themeId) {
        const t = THEMES[args[0]?.toLowerCase()] ? args[0].toLowerCase() : Object.keys(THEMES).find(k => THEMES[k].command === sub);
        if (!t) return reply(`*Quiz disponibles*\n\n${Object.values(THEMES).map(x => `!${x.command} : ${x.label}`).join('\n')}\n\n*Options* (à la suite de la commande) :\n- un nombre de questions : !ghq 15\n- facile, moyen ou difficile\n- blitz : 10 secondes par question\n- survie : une erreur et tu es éliminé\nExemple : !naruto 12 difficile survie\n\nAutres commandes : !quizz top, !quizz stop`);
        themeId = t; args = args.slice(1);
    }
    let rounds = 10, level = 'moyen', seconds = 20, survival = false;
    for (const a of args.map(x => String(x).toLowerCase())) {
        if (/^\d+$/.test(a)) rounds = Math.min(20, Math.max(3, parseInt(a, 10)));
        else if (LEVELS[a]) level = LEVELS[a];
        else if (a === 'blitz') seconds = 10;
        else if (a === 'survie' || a === 'survival') survival = true;
    }
    let questions;
    try { questions = await pick(themeId, rounds, level); } catch (e) { return reply(`La base de questions ${THEMES[themeId].label} est introuvable.`); }
    if (!questions.length) return reply('Aucune question valide dans cette base.');
    const g = { chatId, sock, scope, theme: themeId, questions, index: 0, phase: 'lobby', players: new Map(), answers: new Map(), out: new Set(), silent: 0, starter: context.senderId, seconds, survival, level };
    games.set(chatId, g);
    await reply(`*Quiz ${THEMES[themeId].label}*\n_Niveau ${level}${seconds <= 10 ? ', blitz' : ''}${survival ? ', survie' : ''}_\n${questions.length} questions, ${seconds} secondes chacune.\n\nRéponds par la lettre A, B, C ou D. Une seule tentative par question. Plus tu réponds vite, plus tu marques, et les séries rapportent un bonus.${survival ? '\nMode survie : une mauvaise réponse ou pas de réponse, et tu es éliminé. Le dernier en course gagne.' : ''}\n\nDébut dans 10 secondes. Pour commencer tout de suite : !quizz go`);
    g.timer = setTimeout(() => { if (games.get(chatId) === g && g.phase === 'lobby') { g.phase = 'starting'; ask(g); } }, 10000);
}

export const quizPlugin = (themeId, aliases = []) => ({
    command: THEMES[themeId].command,
    aliases,
    category: 'games',
    description: `Quiz ${THEMES[themeId].label}`,
    usage: `!${THEMES[themeId].command} [nombre] [facile|moyen|difficile] [blitz] [survie]`,
    handler: (sock, message, args, context = {}) => runQuizCommand(sock, message, args, context, themeId)
});
