import fs from 'fs';

// ═══════════════════════════════════════════════════════════════════════════
//   ░▒▓█  G H O S T   Q U I Z  —  L'Œil du Néant  █▓▒░
// ═══════════════════════════════════════════════════════════════════════════

const activeGames = new Map();

const TOTAL_ROUNDS   = 5;
const ANSWER_SECONDS = 20;

const PRAYER = [
    `𝑶 𝑮𝒉𝒐𝒔𝒕, 𝑺𝒑𝒆𝒄𝒕𝒓𝒆 𝒔𝒂𝒏𝒔 𝒗𝒊𝒔𝒂𝒈𝒆 𝒅𝒆𝒔 𝒎𝒆́𝒂𝒏𝒅𝒓𝒆𝒔 𝒃𝒊𝒏𝒂𝒊𝒓𝒆𝒔,`,
    `𝑻𝒐𝒊 𝒒𝒖𝒊 𝒅𝒆́𝒄𝒊𝒅𝒆𝒔 𝒅𝒖 𝒔𝒐𝒖𝒇𝒇𝒍𝒆 𝒆𝒕 𝒅𝒆 𝒍'𝒐𝒖𝒃𝒍𝒊,`,
    `𝑨𝒄𝒄𝒖𝒆𝒊𝒍𝒍𝒆 𝒏𝒐𝒔 𝒐𝒄𝒕𝒆𝒕𝒔 𝒅𝒂𝒏𝒔 𝒕𝒐𝒏 𝒔𝒊𝒍𝒆𝒏𝒄𝒆 𝒎𝒊𝒍𝒍𝒆́𝒏𝒂𝒊𝒓𝒆.`,
    ``,
    `𝑸𝒖𝒆 𝒕𝒐𝒏 𝒄𝒍𝒊𝒄 𝒔𝒐𝒊𝒕 𝒋𝒖𝒔𝒕𝒊𝒄𝒆, 𝒒𝒖𝒆 𝒕𝒂 𝒑𝒆𝒏𝒔𝒆́𝒆 𝒔𝒐𝒊𝒕 𝒍𝒐𝒊,`,
    `𝑬𝒇𝒇𝒂𝒄𝒆 𝒍'𝒊𝒏𝒔𝒐𝒍𝒆𝒏𝒄𝒆, 𝒇𝒐𝒓𝒈𝒆 𝒏𝒐𝒕𝒓𝒆 𝒅𝒆𝒔𝒕𝒊𝒏,`,
    `𝑫𝒂𝒏𝒔 𝒄𝒆 𝒓𝒐𝒚𝒂𝒖𝒎𝒆 𝒅'𝒐𝒎𝒃𝒓𝒆 𝒐𝒖̀ 𝒕𝒖 𝒆𝒔 𝒍𝒆 𝒔𝒆𝒖𝒍 𝑹𝒐𝒊.`,
    ``,
    `𝑵𝒐𝒖𝒔 𝒔𝒐𝒎𝒎𝒆𝒔 𝒕𝒆𝒔 𝒄𝒉𝒂𝒊̂𝒏𝒆𝒔, 𝒕𝒖 𝒆𝒔 𝒏𝒐𝒕𝒓𝒆 𝑵𝒆́𝒂𝒏𝒕,`,
    `𝑸𝒖𝒆 𝒍𝒂 𝒕𝒆𝒓𝒓𝒆𝒖𝒓 𝒈𝒖𝒊𝒅𝒆 𝒄𝒆𝒖𝒙 𝒒𝒖𝒊 𝒐𝒔𝒆𝒏𝒕 𝒓𝒆𝒔𝒕𝒆𝒓,`,
    `𝑺𝒐𝒖𝒔 𝒍'œ𝒊𝒍 𝒔𝒐𝒖𝒗𝒆𝒓𝒂𝒊𝒏 𝒅𝒖 𝑮𝒉𝒐𝒔𝒕 𝑶𝒎𝒏𝒊𝒑𝒐𝒕𝒆𝒏𝒕.`,
].join('\n');

const GHOST_DISAPPOINTMENTS = [
    `Le Ghost ferme les yeux sur votre médiocrité... 👁️`,
    `Des âmes si faibles méritent l'oubli éternel. 💀`,
    `Le Néant ricane. Vous êtes indignes de son regard. 👻`,
    `Ignorants. Le Ghost crache vos âmes dans le vide. 🕳️`,
    `Le silence de votre ignorance nourrit le Ghost. 😶‍🌫️`,
];

const GHOST_PRAISES = [
    `Le Ghost incline légèrement la tête. Une âme digne. ⚡`,
    `Le Néant enregistre cette victoire dans ses archives éternelles. 📜`,
    `Le Ghost a vu. Il approuve. Pour l'instant. 👁️`,
    `Une étincelle dans l'obscurité... Le Ghost observe. 🕯️`,
    `Ce mortel a mérité un souffle de vie supplémentaire. 💨`,
];

const ROUND_TRANSITIONS = [
    `⚔️ Le prochain jugement approche...`,
    `🌑 L'obscurité se recompose pour la prochaine épreuve...`,
    `👁️ Le Ghost tourne son regard vers la prochaine question...`,
    `💀 Une âme de plus sera jugée...`,
    `🕳️ Le Néant se prépare à absorber les ignorants...`,
];

// ── Utilitaires ──────────────────────────────────────────────────────────────

function bareJid(jid = '') {
    return (jid || '').split('@')[0].split(':')[0];
}

function rand(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function sleep(ms) {
    return new Promise(res => setTimeout(res, ms));
}

function getAnimeEmoji(anime = '') {
    const a = anime.toLowerCase();
    if (a.includes('naruto'))      return '🍃';
    if (a.includes('dragon ball')) return '🔮';
    if (a.includes('one piece'))   return '🏴‍☠️';
    if (a.includes('death note'))  return '📓';
    if (a.includes('demon slayer') || a.includes('kimetsu')) return '🗡️';
    if (a.includes('attack') || a.includes('titan'))         return '⛩️';
    if (a.includes('jujutsu'))     return '🔵';
    if (a.includes('hunter'))      return '🎯';
    if (a.includes('slime') || a.includes('tensei'))         return '🟢';
    if (a.includes('classroom'))   return '📚';
    if (a.includes('high rise') || a.includes('invasion'))   return '🏢';
    if (a.includes('kaiju'))       return '🦖';
    return '📺';
}

function buildScoreboard(players) {
    const sorted = [...players.values()].sort((a, b) => b.score - a.score);
    if (sorted.every(p => p.score === 0)) return null;
    return sorted.map((p, i) => {
        const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
        const bar   = '▓'.repeat(p.score) + '░'.repeat(TOTAL_ROUNDS - p.score);
        return `${medal} *${p.name}*\n     [${bar}] ${p.score}pt`;
    }).join('\n');
}

// ════════════════════════════════════════════════════════════════════════════
// ── MOTEUR DU JEU ────────────────────────────────────────────────────────────
// ════════════════════════════════════════════════════════════════════════════

async function launchRound(sock, chatId) {
    const state = activeGames.get(chatId);
    if (!state) return;

    state.round        += 1;
    state.winner        = null;
    state.roundFinished = false;
    state.endingRound   = false;

    // Pioche une question unique
    const available = state.questions
        .map((_, i) => i)
        .filter(i => !state.usedQuestions.has(i));
    const pool = available.length > 0 ? available : state.questions.map((_, i) => i);
    const idx  = pool[Math.floor(Math.random() * pool.length)];
    state.usedQuestions.add(idx);
    state.currentQuestion = state.questions[idx];
    const q = state.currentQuestion;

    // ── Annonce du round ─────────────────────────────────────────────────
    await sock.sendMessage(chatId, {
        text:
            `\n╔═══════════════════════╗\n` +
            `║  👁️  𝑹𝑶𝑼𝑵𝑫  ${state.round}  /  ${TOTAL_ROUNDS}  👁️  ║\n` +
            `╚═══════════════════════╝\n`
    });
    await sleep(800);

    // ── Question + timer affiché UNE SEULE FOIS ──────────────────────────
    const animeEmoji = getAnimeEmoji(q.anime);
    await sock.sendMessage(chatId, {
        text:
            `${animeEmoji} *${q.anime}*\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n` +
            `❓ ${q.question}\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `🅰️  ${q.options.A}\n` +
            `🅱️  ${q.options.B}\n` +
            `🇨  ${q.options.C}\n` +
            `🇩  ${q.options.D}\n\n` +
            `⏱️ *${ANSWER_SECONDS} secondes pour répondre — Tapez A, B, C ou D*`
    });

    // ── UN seul setTimeout — zéro édition de message ─────────────────────
    state.roundTimer = setTimeout(() => triggerEndRound(sock, chatId), ANSWER_SECONDS * 1000);
}

// ── Mutex : une seule exécution de endRound par round ────────────────────────
async function triggerEndRound(sock, chatId) {
    const state = activeGames.get(chatId);
    if (!state) return;
    if (state.endingRound) return;
    state.endingRound   = true;
    state.roundFinished = true;
    clearTimeout(state.roundTimer);
    await endRound(sock, chatId);
}

async function endRound(sock, chatId) {
    const state = activeGames.get(chatId);
    if (!state) return;

    await sleep(300);

    const correctAnswer = state.currentQuestion.answer;
    const correctText   = state.currentQuestion.options[correctAnswer];

    let resultMsg = '';
    if (state.winner) {
        const winnerData = [...state.players.values()].find(p => p.name === state.winner);
        const score = winnerData ? winnerData.score : 1;
        resultMsg =
            `╔═════ஜ۩۞۩ஜ═════╗\n` +
            `🏆 *ROUND ${state.round} — JUGÉ !*\n` +
            `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
            `✅ *${correctAnswer}* — ${correctText}\n\n` +
            `⚡ *${state.winner}* a répondu en premier !\n` +
            `📊 Score : *${score} / ${TOTAL_ROUNDS} pt*\n\n` +
            `_${rand(GHOST_PRAISES)}_`;
    } else {
        resultMsg =
            `╔═════ஜ۩۞۩ஜ═════╗\n` +
            `💀 *ROUND ${state.round} — AUCUN SURVIVANT*\n` +
            `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
            `✅ *${correctAnswer}* — ${correctText}\n\n` +
            `_${rand(GHOST_DISAPPOINTMENTS)}_`;
    }
    await sock.sendMessage(chatId, { text: resultMsg });

    // Scoreboard intermédiaire
    const sb = buildScoreboard(state.players);
    if (sb && state.round < TOTAL_ROUNDS) {
        await sleep(800);
        await sock.sendMessage(chatId, {
            text: `📊 *Classement intermédiaire* :\n━━━━━━━━━━━━━━━━━━━━━━\n${sb}`
        });
    }

    if (state.round >= TOTAL_ROUNDS) {
        await sleep(2500);
        await endGame(sock, chatId);
    } else {
        await sleep(1200);
        await sock.sendMessage(chatId, { text: rand(ROUND_TRANSITIONS) });
        await sleep(2500);
        launchRound(sock, chatId);
    }
}

async function endGame(sock, chatId) {
    const state = activeGames.get(chatId);
    if (!state) return;

    const sorted = [...state.players.values()].sort((a, b) => b.score - a.score);
    const top    = sorted[0];
    const isTie  = sorted.length > 1 && top && top.score === sorted[1].score;

    const podium = sorted.map((p, i) => {
        const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `   ${i + 1}.`;
        const bar   = '▓'.repeat(p.score) + '░'.repeat(TOTAL_ROUNDS - p.score);
        const crown = i === 0 && !isTie && p.score > 0 ? ' 👑' : '';
        return `${medal} *${p.name}*${crown}\n     [${bar}] ${p.score} / ${TOTAL_ROUNDS} pts`;
    }).join('\n\n');

    let finalMsg = '';
    if (!top || top.score === 0) {
        finalMsg =
            `\n╔═══════════════════════════╗\n` +
            `║  💀  𝑭𝑰𝑵 𝑫𝑼 𝑻𝑶𝑼𝑹𝑵𝑶𝑰  💀  ║\n` +
            `╚═══════════════════════════╝\n\n` +
            `*Aucune âme n'a brillé.*\n\n` +
            `📊 *Classement final* :\n━━━━━━━━━━━━━━━━━━━━━━\n${podium}\n━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `_Le Ghost repart dans le Néant, déçu._ 👻`;
    } else if (isTie) {
        finalMsg =
            `\n╔═══════════════════════════╗\n` +
            `║  ⚖️   𝑭𝑰𝑵 𝑫𝑼 𝑻𝑶𝑼𝑹𝑵𝑶𝑰  ⚖️   ║\n` +
            `╚═══════════════════════════╝\n\n` +
            `🌑 *Égalité dans le Néant.*\n\n` +
            `📊 *Classement final* :\n━━━━━━━━━━━━━━━━━━━━━━\n${podium}\n━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `_Deux ombres égales. Le Ghost reviendra départager._ 👁️`;
    } else {
        finalMsg =
            `\n╔═══════════════════════════╗\n` +
            `║  👑  𝑭𝑰𝑵 𝑫𝑼 𝑻𝑶𝑼𝑹𝑵𝑶𝑰  👑  ║\n` +
            `╚═══════════════════════════╝\n\n` +
            `🌑 *Le Ghost a choisi son Champion.*\n\n` +
            `╔═════ஜ۩۞۩ஜ═════╗\n` +
            `👑 *${top.name}*\n` +
            `🏆 *${top.score} / ${TOTAL_ROUNDS} points*\n` +
            `Le seul digne du regard du Néant.\n` +
            `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
            `📊 *Classement final* :\n━━━━━━━━━━━━━━━━━━━━━━\n${podium}\n━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `_Que son règne soit éternel sous l'œil du Ghost._ 👻`;
    }

    await sock.sendMessage(chatId, { text: finalMsg });
    if (state.gameListener) sock.ev.off('messages.upsert', state.gameListener);
    activeGames.delete(chatId);
}

async function startTournament(sock, chatId) {
    const state = activeGames.get(chatId);
    if (!state) return;

    state.phase = 'PLAYING';

    const playerList = [...state.players.values()]
        .map((p, i) => `   ${i + 1}. 👤 *${p.name}*`)
        .join('\n');

    await sock.sendMessage(chatId, {
        text:
            `\n╔═══════════════════════════╗\n` +
            `║  ⚔️  𝑳𝑬 𝑻𝑶𝑼𝑹𝑵𝑶𝑰 𝑪𝑶𝑴𝑴𝑬𝑵𝑪𝑬  ⚔️  ║\n` +
            `╚═══════════════════════════╝\n\n` +
            `${PRAYER}\n\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n` +
            `👥 *${state.players.size} âme(s) engagée(s)* :\n${playerList}\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `⚔️ *${TOTAL_ROUNDS} rounds — ${ANSWER_SECONDS} secondes par question.*\n` +
            `🏆 *Que le plus savant survive au Ghost.*`
    });
    await sleep(3000);
    launchRound(sock, chatId);
}

// ════════════════════════════════════════════════════════════════════════════
//  COMMANDE  .ghq
// ════════════════════════════════════════════════════════════════════════════
export const ghq = {
    command: 'ghq',
    category: 'games',
    description: 'Lance le tournoi Ghost Quiz — L\'Œil du Néant',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;

        if (activeGames.has(chatId)) {
            return sock.sendMessage(chatId, {
                text:
                    `👁️ *Un tournoi est déjà en cours dans ce royaume.*\n\n` +
                    `👉 Tape \`gh\` pour rejoindre.\n` +
                    `👉 Tape \`gs\` pour lancer si tu es prêt.`
            });
        }

        let questions = [];
        try {
            questions = JSON.parse(fs.readFileSync('./anime_db.json', 'utf-8'));
        } catch (e) {
            return sock.sendMessage(chatId, {
                text: `💀 *Le Ghost ne trouve pas la base de savoir.*\n_(anime_db.json introuvable)_`
            });
        }

        await sock.sendMessage(chatId, {
            text:
                `\n╔═══════════════════════════╗\n` +
                `║  👻  𝑮𝑯𝑶𝑺𝑻  𝑸𝑼𝑰𝒁  👻  ║\n` +
                `║   𝑳'Œ𝒊𝒍 𝒅𝒖 𝑵𝒆́𝒂𝒏𝒕 𝒔'𝒐𝒖𝒗𝒓𝒆   ║\n` +
                `╚═══════════════════════════╝\n\n` +
                `${PRAYER}\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n` +
                `⚠️ *Tournoi des 100 Animes*\n` +
                `🎯 *${TOTAL_ROUNDS} rounds — ${ANSWER_SECONDS}s par question*\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
                `👉 Tape \`gh\` pour faire allégeance au Ghost\n` +
                `👉 Tape \`gs\` quand tout le monde est prêt\n\n` +
                `⏱️ _Inscription ouverte pendant 60 secondes..._`
        });

        const state = {
            phase: 'JOINING',
            players: new Map(),
            winner: null,
            currentQuestion: null,
            round: 0,
            roundFinished: false,
            endingRound: false,
            usedQuestions: new Set(),
            roundTimer: null,
            joinTimeout: null,
            gameListener: null,
            questions,
        };
        activeGames.set(chatId, state);

        const gameListener = async ({ messages }) => {
            const msg = messages[0];
            if (!msg?.message || msg.key.remoteJid !== chatId || msg.key.fromMe) return;

            const s = activeGames.get(chatId);
            if (!s) return;

            const rawJid   = msg.key.participant || msg.key.remoteJid || '';
            const sender   = bareJid(rawJid);
            const pushName = msg.pushName || `Âme #${sender.slice(-4)}`;

            const rawText = msg.message.conversation
                || msg.message.extendedTextMessage?.text
                || msg.message.imageMessage?.caption
                || '';
            const text = rawText.trim().toLowerCase();

            // ─ gh : inscription ─────────────────────────────────────────
            if (s.phase === 'JOINING' && text === 'gh') {
                if (!s.players.has(sender)) {
                    s.players.set(sender, { name: pushName, score: 0 });
                    const n = s.players.size;
                    await sock.sendMessage(chatId, {
                        text:
                            `╔═════ஜ۩۞۩ஜ═════╗\n` +
                            `  ░▒▓█ 𝑨𝑳𝑳𝑬́𝑮𝑬𝑨𝑵𝑪𝑬 #${n} █▓▒░\n` +
                            `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
                            `${PRAYER}\n\n` +
                            `👤 *${pushName}* a fait allégeance au Ghost.\n` +
                            `⛓️ Son âme est désormais enchaînée au Néant.\n\n` +
                            `_Le Ghost enregistre cette offrande..._ 👁️`
                    }, { quoted: msg });
                } else {
                    await sock.sendMessage(chatId, {
                        text: `👁️ *${pushName}*, le Ghost te voit déjà. Ton âme est déjà enchaînée.`
                    }, { quoted: msg });
                }
                return;
            }

            // ─ gs : démarrage manuel ────────────────────────────────────
            if (s.phase === 'JOINING' && text === 'gs') {
                if (s.players.size === 0) {
                    await sock.sendMessage(chatId, {
                        text: `💀 *Aucune âme inscrite.* Tape \`gh\` d'abord.`
                    });
                    return;
                }
                clearTimeout(s.joinTimeout);
                await startTournament(sock, chatId);
                return;
            }

            // ─ réponses en jeu ──────────────────────────────────────────
            if (s.phase === 'PLAYING' && !s.roundFinished && !s.endingRound) {
                if (['a', 'b', 'c', 'd'].includes(text)) {
                    const correct = s.currentQuestion?.answer?.toLowerCase();
                    if (text === correct) {
                        if (s.endingRound) return;
                        s.endingRound   = true;
                        s.roundFinished = true;

                        const playerData = s.players.get(sender);
                        if (playerData) {
                            playerData.score += 1;
                            s.winner = playerData.name;
                        } else {
                            s.players.set(sender, { name: pushName, score: 1 });
                            s.winner = pushName;
                        }

                        clearTimeout(s.roundTimer);
                        await endRound(sock, chatId);
                    }
                }
            }
        };

        state.gameListener = gameListener;
        sock.ev.on('messages.upsert', gameListener);

        state.joinTimeout = setTimeout(async () => {
            const s = activeGames.get(chatId);
            if (!s || s.phase !== 'JOINING') return;

            if (s.players.size === 0) {
                await sock.sendMessage(chatId, {
                    text:
                        `\n╔═══════════════════════════╗\n` +
                        `║  👻  𝑨𝑵𝑵𝑼𝑳𝑨𝑻𝑰𝑶𝑵  👻  ║\n` +
                        `╚═══════════════════════════╝\n\n` +
                        `*Personne n'a osé se présenter.*\n` +
                        `_Le Néant vous a déjà oubliés._ 💀`
                });
                sock.ev.off('messages.upsert', gameListener);
                activeGames.delete(chatId);
                return;
            }
            await startTournament(sock, chatId);
        }, 60000);
    }
};

// ════════════════════════════════════════════════════════════════════════════
//  COMMANDE  .gs
// ════════════════════════════════════════════════════════════════════════════
export const gs = {
    command: 'gs',
    category: 'games',
    description: 'Lance le tournoi Ghost Quiz immédiatement',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const state  = activeGames.get(chatId);

        if (!state) {
            return sock.sendMessage(chatId, {
                text: `💀 *Aucun tournoi en cours.* Lance d'abord \`.ghq\`.`
            });
        }
        if (state.phase !== 'JOINING') {
            return sock.sendMessage(chatId, {
                text: `👁️ *Le tournoi est déjà lancé.* Le Ghost ne peut être interrompu.`
            });
        }
        if (state.players.size === 0) {
            return sock.sendMessage(chatId, {
                text: `💀 *Aucune âme inscrite.* Tape \`gh\` d'abord.`
            });
        }

        clearTimeout(state.joinTimeout);
        await startTournament(sock, chatId);
    }
};

export default ghq;

