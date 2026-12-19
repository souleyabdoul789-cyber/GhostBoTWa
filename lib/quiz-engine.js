/** Moteur de quiz unique : une partie par discussion, scoring à la vitesse, classement durable. */
import fs from 'fs';
import path from 'path';
import store from './lightweight_store.js';
import { addEvent } from './ghost-friends.js';

export const THEMES = {
    anime:        { command: 'ghq',    file: 'anime_db.json',        label: 'Anime',            tag: 'anime' },
    culture:      { command: 'ghc',    file: 'culture_db.json',      label: 'Culture générale', tag: 'category' },
    darkmoon:     { command: 'drm',    file: 'darkmoon_db.json',     label: 'Dark Moon',        tag: 'theme' },
    naruto:       { command: 'naruto', file: 'naruto_db.json',       label: 'Naruto',           tag: 'anime' },
    onepiece:     { command: 'op',     file: 'onepiece_db.json',     label: 'One Piece',        tag: 'anime' },
    sololeveling: { command: 'slv',    file: 'sololeveling_db.json', label: 'Solo Leveling',    tag: 'anime' },
    bts:          { command: 'bts',    file: 'bts_db.json',          label: 'BTS',              tag: 'category' }
};
const SECONDS = 20;
const LETTERS = ['A', 'B', 'C', 'D'];
const games = new Map();
const cache = new Map();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const hasActiveQuiz = chatId => games.has(chatId);

function load(themeId) {
    if (cache.has(themeId)) return cache.get(themeId);
    const theme = THEMES[themeId];
    const raw = JSON.parse(fs.readFileSync(path.join(process.cwd(), theme.file), 'utf8'));
    const valid = raw.filter(q => q && typeof q.question === 'string' && q.options && LETTERS.every(l => typeof q.options[l] === 'string' && q.options[l].trim()) && LETTERS.includes(String(q.answer).trim().toUpperCase()))
        .map(q => ({ question: q.question.trim(), tag: q[theme.tag] || '', options: LETTERS.map(l => q.options[l].trim()), answer: LETTERS.indexOf(String(q.answer).trim().toUpperCase()) }));
    cache.set(themeId, valid);
    return valid;
}

/** Tire des questions sans répétition et mélange les propositions. */
function pick(themeId, count) {
    return shuffle([...load(themeId)]).slice(0, count).map(q => {
        const order = shuffle([0, 1, 2, 3]);
        return { ...q, options: order.map(i => q.options[i]), answer: order.indexOf(q.answer) };
    });
}

const say = (game, text) => game.sock.sendMessage(game.chatId, { text }).catch(e => console.warn('[Quiz]', e.message));
const nameOf = p => p.name || 'Joueur';
const ranking = game => [...game.players.entries()].map(([jid, p]) => ({ jid, ...p })).sort((a, b) => b.score - a.score || b.correct - a.correct);
const podium = (list, n = 3) => list.slice(0, n).map((p, i) => `${i + 1}. ${nameOf(p)} : ${p.score} pts`).join('\n');

async function ask(game) {
    if (games.get(game.chatId) !== game) return;
    const q = game.questions[game.index];
    game.phase = 'question';
    game.answers = new Map();
    game.startedAt = Date.now();
    const tag = q.tag ? ` · ${q.tag}` : '';
    await say(game, `*Question ${game.index + 1}/${game.questions.length}*${tag}\n\n${q.question}\n\n${q.options.map((o, i) => `*${LETTERS[i]}.* ${o}`).join('\n')}\n\n_Réponds par A, B, C ou D. ${SECONDS} secondes._`);
    game.startedAt = Date.now();
    game.timer = setTimeout(() => closeQuestion(game), SECONDS * 1000);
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
    const last = game.index + 1 >= game.questions.length;
    if (!last && (game.index + 1) % 5 === 0 && game.players.size) text += `\n\n*Classement provisoire*\n${podium(ranking(game))}`;
    await say(game, text);
    if (game.silent >= 2) { await say(game, '_Personne ne répond, la partie est arrêtée._'); return finish(game); }
    if (last) return finish(game);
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
    let text = `*Résultats : ${THEMES[game.theme].label}*\n\n${list.slice(0, 5).map((p, i) => `${i + 1}. ${nameOf(p)} : ${p.score} pts (${p.correct}/${total})`).join('\n')}`;
    if (best.bestStreak >= 3) text += `\n\nMeilleure série : ${nameOf(best)}, ${best.bestStreak} d'affilée.`;
    text += `\n\n_Classement général : !quizz top. Rejouer : !${THEMES[game.theme].command}_`;
    await say(game, text);
    const fk = jid => `${game.sock.tenantId ? `${game.sock.tenantId}|` : ''}${jid}`;
    addEvent(fk(list[0].jid), `a gagné le quiz ${THEMES[game.theme].label} avec ${list[0].score} points`);
    list.slice(1, 3).forEach(p => addEvent(fk(p.jid), `a joué le quiz ${THEMES[game.theme].label} (${p.score} points)`));
    try {
        const key = 'quiz_top';
        const all = (await store.getSetting(game.scope, key)) || {};
        list.forEach((p, i) => {
            const e = all[p.jid] || { points: 0, wins: 0, games: 0 };
            all[p.jid] = { name: nameOf(p), points: e.points + p.score, wins: e.wins + (i === 0 ? 1 : 0), games: e.games + 1 };
        });
        await store.saveSetting(game.scope, key, all);
    } catch (e) { console.warn('[Quiz] classement non sauvegardé :', e.message); }
}

/** Appelé par le routeur de messages. Renvoie true si le message était une réponse au quiz. */
export async function handleQuizMessage(sock, message, { chatId, senderId, text }) {
    const game = games.get(chatId);
    if (!game || game.phase !== 'question') return false;
    const m = String(text || '').trim().match(/^([a-d1-4])\s*[).:!]?$/i);
    if (!m) return false;
    if (game.answers.has(senderId)) return true;
    const choice = /\d/.test(m[1]) ? Number(m[1]) - 1 : LETTERS.indexOf(m[1].toUpperCase());
    const q = game.questions[game.index];
    const player = game.players.get(senderId) || { score: 0, correct: 0, streak: 0, bestStreak: 0 };
    player.name = message.pushName || player.name || 'Joueur';
    const elapsed = Date.now() - game.startedAt;
    const correct = choice === q.answer;
    let points = 0;
    if (correct) {
        points = 100 + Math.round(50 * Math.max(0, 1 - elapsed / (SECONDS * 1000))) + Math.min(50, player.streak * 10);
        player.score += points; player.correct++; player.streak++; player.bestStreak = Math.max(player.bestStreak, player.streak);
    } else player.streak = 0;
    game.players.set(senderId, player);
    game.answers.set(senderId, { name: player.name, correct, points, t: elapsed });
    try { await sock.sendMessage(chatId, { react: { text: '👍', key: message.key } }); } catch { /* sans importance */ }
    if ([...game.players.keys()].every(j => game.answers.has(j))) setTimeout(() => closeQuestion(game), 1200);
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
    if (game) return reply(`Une partie est déjà en cours (${THEMES[game.theme].label}). Pour l'arrêter : !quizz stop`);
    if (!themeId) {
        const t = THEMES[args[0]?.toLowerCase()] ? args[0].toLowerCase() : Object.keys(THEMES).find(k => THEMES[k].command === sub);
        if (!t) return reply(`*Quiz disponibles*\n\n${Object.values(THEMES).map(x => `!${x.command} : ${x.label}`).join('\n')}\n\nAjoute un nombre de questions, par exemple !ghq 15.\nAutres commandes : !quizz top, !quizz stop`);
        themeId = t; args = args.slice(1);
    }
    let questions;
    try { questions = pick(themeId, Math.min(20, Math.max(3, parseInt(args[0], 10) || 10))); } catch (e) { return reply(`La base de questions ${THEMES[themeId].label} est introuvable.`); }
    if (!questions.length) return reply('Aucune question valide dans cette base.');
    const g = { chatId, sock, scope, theme: themeId, questions, index: 0, phase: 'lobby', players: new Map(), answers: new Map(), silent: 0, starter: context.senderId };
    games.set(chatId, g);
    await reply(`*Quiz ${THEMES[themeId].label}*\n${questions.length} questions, ${SECONDS} secondes chacune.\n\nRéponds par la lettre A, B, C ou D. Une seule tentative par question. Plus tu réponds vite, plus tu marques, et les séries rapportent un bonus.\n\nDébut dans 10 secondes. Pour commencer tout de suite : !quizz go`);
    g.timer = setTimeout(() => { if (games.get(chatId) === g && g.phase === 'lobby') { g.phase = 'starting'; ask(g); } }, 10000);
}

export const quizPlugin = (themeId, aliases = []) => ({
    command: THEMES[themeId].command,
    aliases,
    category: 'games',
    description: `Quiz ${THEMES[themeId].label}`,
    usage: `!${THEMES[themeId].command} [nombre de questions]`,
    handler: (sock, message, args, context = {}) => runQuizCommand(sock, message, args, context, themeId)
});
