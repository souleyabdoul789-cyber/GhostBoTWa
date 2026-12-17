import fs from 'fs';

// ═══════════════════════════════════════════════════════════════════════════
//   ░▒▓█  N A R U T O   Q U I Z  —  Dattebayo !  █▓▒░
//   Le Chemin du Ninja — Qui connaît vraiment Konoha ?
// ═══════════════════════════════════════════════════════════════════════════

const activeGames = new Map();

const TOTAL_ROUNDS   = 10;
const ANSWER_SECONDS = 20;

// ── Textes thématiques ───────────────────────────────────────────────────────

const NARUTO_OATH = [
    `🍃 *Le Vent de la Feuille souffle sur ce royaume...*`,
    ``,
    `_Dans les ruelles de Konoha, un ninja sans clan_`,
    `_a prouvé que la volonté surpasse le sang._`,
    `_Celui qui abandonne n'est qu'un déchet —_`,
    `_mais celui qui abandonne ses camarades est pire qu'un déchet._`,
    ``,
    `*— Obito Uchiha, repris par Kakashi Hatake*`,
    ``,
    `🔥 *La Flamme de la Jeunesse brûle en toi !*`,
    `⚡ *Prouve que tu mérites le bandeau de Konoha.*`,
].join('\n');

const WIN_PHRASES = [
    `🍃 Dattebayo ! Cette âme connaît Konoha mieux que ses rues ! ⚡`,
    `🔥 Le Ghost de la Feuille approuve. Ce ninja est digne. 👁️`,
    `💨 Rapide comme le Yondaime — cette réponse était parfaite. ⚡`,
    `🌀 Le Rasengan de la connaissance a frappé juste ! 🍃`,
    `👁️ Même le Sharingan n'aurait pas fait mieux. Impressionnant.`,
    `🐸 Jiraiya lui-même hocherait la tête. 📜`,
    `⚡ Ce shinobi porte la Volonté du Feu dans son savoir ! 🔥`,
];

const LOSE_PHRASES = [
    `💀 Même un Genin de seconde zone connaissait ça... Décevant.`,
    `🕳️ Le Néant de Konoha vous a engloutis. Honte à vous.`,
    `👻 Orochimaru ricane depuis son repaire. Quelle ignorance.`,
    `😶‍🌫️ Zabuza aurait pleuré de honte pour vous.`,
    `💀 Même Naruto en bas âge — celui qui échouait tout — savait ça.`,
    `🌑 L'obscurité vous a vaincus avant la question.`,
    `😤 Maito Guy vous ferait faire mille pompes pour cette erreur.`,
];

const TRANSITIONS = [
    `🍃 _Le vent de la Feuille murmure la prochaine épreuve..._`,
    `⚡ _La foudre de Kumogakure annonce le prochain jugement..._`,
    `🔥 _La Volonté du Feu forge la prochaine question..._`,
    `🌀 _Le Tourbillon de l'Uzumaki tourne vers le prochain défi..._`,
    `👁️ _Le Sharingan lit la prochaine question dans le futur..._`,
    `🐸 _Les Crapauds Sages prophétisent la suite..._`,
    `💀 _L'Akatsuki prépare la prochaine capture..._`,
];

const RANK_TITLES = [
    { min: 10, title: '🔴 *KAGE* — Ombre du Village' },
    { min: 8,  title: '⚡ *JONIN ÉLITE* — Digne du Hokage' },
    { min: 6,  title: '🍃 *JONIN* — Ninja confirmé' },
    { min: 4,  title: '📜 *CHUNIN* — En bonne voie' },
    { min: 2,  title: '🎓 *GENIN* — Il reste du chemin' },
    { min: 0,  title: '💀 *ACADÉMICIEN* — Retourne à l\'école' },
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

function getRank(score) {
    for (const r of RANK_TITLES) {
        if (score >= r.min) return r.title;
    }
    return RANK_TITLES[RANK_TITLES.length - 1].title;
}

function buildScoreboard(players) {
    const sorted = [...players.values()].sort((a, b) => b.score - a.score);
    if (sorted.every(p => p.score === 0)) return null;
    return sorted.map((p, i) => {
        const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `  ${i + 1}.`;
        const bar   = '▓'.repeat(p.score) + '░'.repeat(TOTAL_ROUNDS - p.score);
        const rank  = getRank(p.score);
        return `${medal} *${p.name}*\n     [${bar}] ${p.score}pt — ${rank}`;
    }).join('\n\n');
}

// ════════════════════════════════════════════════════════════════════════════
// ── MOTEUR ───────────────────────────────────────────────────────────────────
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
            `\n╔══════════════════════════╗\n` +
            `║  🍃  É P R E U V E  ${String(state.round).padStart(2,'0')}  /  ${TOTAL_ROUNDS}  🍃  ║\n` +
            `╚══════════════════════════╝\n`
    });
    await sleep(700);

    // ── Question ─────────────────────────────────────────────────────────
    await sock.sendMessage(chatId, {
        text:
            `🍥 *NARUTO QUIZ*\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n` +
            `❓ *${q.question}*\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `🅰️  ${q.options.A}\n` +
            `🅱️  ${q.options.B}\n` +
            `🇨  ${q.options.C}\n` +
            `🇩  ${q.options.D}\n\n` +
            `⏱️ *${ANSWER_SECONDS}s — Dattebayo ! Tapez A, B, C ou D*`
    });

    // ── Timer unique ─────────────────────────────────────────────────────
    state.roundTimer = setTimeout(() => triggerEndRound(sock, chatId), ANSWER_SECONDS * 1000);
}

async function triggerEndRound(sock, chatId) {
    const state = activeGames.get(chatId);
    if (!state || state.endingRound) return;
    state.endingRound   = true;
    state.roundFinished = true;
    clearTimeout(state.roundTimer);
    await endRound(sock, chatId);
}

async function endRound(sock, chatId) {
    const state = activeGames.get(chatId);
    if (!state) return;

    await sleep(300);

    const ca  = state.currentQuestion.answer;
    const ct  = state.currentQuestion.options[ca];

    if (state.winner) {
        const wd    = [...state.players.values()].find(p => p.name === state.winner);
        const score = wd ? wd.score : 1;
        await sock.sendMessage(chatId, {
            text:
                `╔═════ஜ۩۞۩ஜ═════╗\n` +
                `⚡ *ÉPREUVE ${state.round} — JUGÉE !*\n` +
                `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
                `✅ *${ca}* — ${ct}\n\n` +
                `🍃 *${state.winner}* répond en premier !\n` +
                `📊 Score : *${score} / ${TOTAL_ROUNDS} pt*\n\n` +
                `_${rand(WIN_PHRASES)}_`
        });
    } else {
        await sock.sendMessage(chatId, {
            text:
                `╔═════ஜ۩۞۩ஜ═════╗\n` +
                `💀 *ÉPREUVE ${state.round} — AUCUN NINJA !*\n` +
                `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
                `✅ *${ca}* — ${ct}\n\n` +
                `_${rand(LOSE_PHRASES)}_`
        });
    }

    // Classement intermédiaire
    const sb = buildScoreboard(state.players);
    if (sb && state.round < TOTAL_ROUNDS) {
        await sleep(800);
        await sock.sendMessage(chatId, {
            text: `📊 *Classement — Rang actuel* :\n━━━━━━━━━━━━━━━━━━━━━━\n${sb}\n━━━━━━━━━━━━━━━━━━━━━━`
        });
    }

    if (state.round >= TOTAL_ROUNDS) {
        await sleep(2500);
        await endGame(sock, chatId);
    } else {
        await sleep(1200);
        await sock.sendMessage(chatId, { text: rand(TRANSITIONS) });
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
        const rank  = getRank(p.score);
        const crown = i === 0 && !isTie && p.score > 0 ? ' 🏆' : '';
        return `${medal} *${p.name}*${crown}\n     [${bar}] ${p.score} / ${TOTAL_ROUNDS}\n     ${rank}`;
    }).join('\n\n');

    let finalMsg = '';

    if (!top || top.score === 0) {
        finalMsg =
            `\n╔══════════════════════════════╗\n` +
            `║  💀  F I N  D U  T O U R N O I  💀  ║\n` +
            `╚══════════════════════════════╝\n\n` +
            `*Pas un seul point marqué.*\n` +
            `_Konoha vous renie. Zabuza pleure pour vous._ 😤\n\n` +
            `📊 *Classement final* :\n━━━━━━━━━━━━━━━━━━━━━━\n${podium}\n━━━━━━━━━━━━━━━━━━━━━━`;
    } else if (isTie) {
        finalMsg =
            `\n╔══════════════════════════════╗\n` +
            `║  ⚖️   F I N  D U  T O U R N O I  ⚖️   ║\n` +
            `╚══════════════════════════════╝\n\n` +
            `⚡ *Égalité parfaite !*\n` +
            `_Même le Sharingan ne peut les départager..._\n\n` +
            `📊 *Classement final* :\n━━━━━━━━━━━━━━━━━━━━━━\n${podium}\n━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `_Une revanche s'impose. Croyez-y — Dattebayo !_ 🍃`;
    } else {
        finalMsg =
            `\n╔══════════════════════════════╗\n` +
            `║  🏆  F I N  D U  T O U R N O I  🏆  ║\n` +
            `╚══════════════════════════════╝\n\n` +
            `🍃 *La Volonté du Feu a choisi son Champion !*\n\n` +
            `╔═════ஜ۩۞۩ஜ═════╗\n` +
            `🏆 *${top.name}*\n` +
            `⚡ *${top.score} / ${TOTAL_ROUNDS} épreuves maîtrisées*\n` +
            `${getRank(top.score)}\n` +
            `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
            `📊 *Classement final* :\n━━━━━━━━━━━━━━━━━━━━━━\n${podium}\n━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `_"Je ne recule jamais, je ne mens jamais, et je ne me repens jamais !"_\n` +
            `_— Naruto Uzumaki_ 🍃`;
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
        .map((p, i) => `   ${i + 1}. 🍃 *${p.name}*`)
        .join('\n');

    await sock.sendMessage(chatId, {
        text:
            `\n╔══════════════════════════════╗\n` +
            `║  ⚡  L E  T O U R N O I  C O M M E N C E  ⚡  ║\n` +
            `╚══════════════════════════════╝\n\n` +
            `${NARUTO_OATH}\n\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n` +
            `👥 *${state.players.size} ninja(s) engagé(s)* :\n${playerList}\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `🎯 *${TOTAL_ROUNDS} épreuves — ${ANSWER_SECONDS}s par question*\n` +
            `🏆 *Seul le vrai fan de Naruto survivra.*\n\n` +
            `_Que la Volonté du Feu guide tes réponses !_ 🔥`
    });
    await sleep(3000);
    launchRound(sock, chatId);
}

// ════════════════════════════════════════════════════════════════════════════
//  COMMANDE  .naruto  —  Ouvre l'inscription
// ════════════════════════════════════════════════════════════════════════════
export const naruto = {
    command: 'naruto',
    category: 'games',
    description: 'Lance le Naruto Quiz — Prouve que tu connais Konoha !',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;

        if (activeGames.has(chatId)) {
            return sock.sendMessage(chatId, {
                text:
                    `🍃 *Un tournoi Naruto est déjà en cours !*\n\n` +
                    `👉 Tape \`nr\` pour rejoindre le village.\n` +
                    `👉 Tape \`ns\` pour lancer si tu es prêt.`
            });
        }

        let questions = [];
        try {
            questions = JSON.parse(fs.readFileSync('./naruto_db.json', 'utf-8'));
        } catch (e) {
            return sock.sendMessage(chatId, {
                text: `💀 *Erreur* : naruto_db.json introuvable.\n_L'Akatsuki a volé la base de données..._ 👻`
            });
        }

        await sock.sendMessage(chatId, {
            text:
                `\n╔══════════════════════════════╗\n` +
                `║  🍃  N A R U T O  Q U I Z  🍃  ║\n` +
                `║  Le Chemin du Ninja s'ouvre  ║\n` +
                `╚══════════════════════════════╝\n\n` +
                `${NARUTO_OATH}\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n` +
                `🎯 *${TOTAL_ROUNDS} épreuves — ${ANSWER_SECONDS}s chacune*\n` +
                `📚 *${questions.length} questions dans la base*\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
                `👉 Tape \`nr\` pour rejoindre et prêter serment\n` +
                `👉 Tape \`ns\` quand tout le monde est prêt\n\n` +
                `⏱️ _Inscription ouverte 60 secondes..._\n` +
                `🔥 _Dattebayo !_`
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

        // ── Écouteur central ─────────────────────────────────────────────
        const gameListener = async ({ messages }) => {
            const msg = messages[0];
            if (!msg?.message || msg.key.remoteJid !== chatId || msg.key.fromMe) return;

            const s = activeGames.get(chatId);
            if (!s) return;

            const rawJid   = msg.key.participant || msg.key.remoteJid || '';
            const sender   = bareJid(rawJid);
            const pushName = msg.pushName || `Ninja #${sender.slice(-4)}`;
            const rawText  = msg.message.conversation
                || msg.message.extendedTextMessage?.text
                || msg.message.imageMessage?.caption
                || '';
            const text = rawText.trim().toLowerCase();

            // ─ nr : rejoindre ───────────────────────────────────────────
            if (s.phase === 'JOINING' && text === 'nr') {
                if (!s.players.has(sender)) {
                    s.players.set(sender, { name: pushName, score: 0 });
                    const n = s.players.size;
                    await sock.sendMessage(chatId, {
                        text:
                            `╔═════ஜ۩۞۩ஜ═════╗\n` +
                            `  🍃 SERMENT DU NINJA #${n} 🍃\n` +
                            `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
                            `🍥 *${pushName}* a rejoint le Village !\n\n` +
                            `_"Je ne recule jamais._\n` +
                            `_Je ne mens jamais._\n` +
                            `_Et je ne me repens jamais !"_\n\n` +
                            `🔥 *Que la Volonté du Feu te guide, ninja !* 🍃`
                    }, { quoted: msg });
                } else {
                    await sock.sendMessage(chatId, {
                        text: `🍃 *${pushName}*, tu es déjà inscrit(e) dans les rangs de Konoha !`
                    }, { quoted: msg });
                }
                return;
            }

            // ─ ns : démarrage manuel ────────────────────────────────────
            if (s.phase === 'JOINING' && text === 'ns') {
                if (s.players.size === 0) {
                    await sock.sendMessage(chatId, {
                        text: `💀 *Aucun ninja inscrit.* Tape \`nr\` pour rejoindre d'abord.`
                    });
                    return;
                }
                clearTimeout(s.joinTimeout);
                await startTournament(sock, chatId);
                return;
            }

            // ─ nst : arrêt forcé ────────────────────────────────────────
            if (text === 'nst') {
                clearTimeout(s.roundTimer);
                clearTimeout(s.joinTimeout);
                await sock.sendMessage(chatId, {
                    text:
                        `\n╔══════════════════════════════╗\n` +
                        `║  ⚠️   T O U R N O I  A R R Ê T É  ⚠️   ║\n` +
                        `╚══════════════════════════════╝\n\n` +
                        `🌑 *Le tournoi Naruto a été interrompu.*\n` +
                        `_L'Akatsuki a perturbé l'épreuve..._ 👻`
                });
                if (s.gameListener) sock.ev.off('messages.upsert', s.gameListener);
                activeGames.delete(chatId);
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

        // ── Timeout auto 60s ─────────────────────────────────────────────
        state.joinTimeout = setTimeout(async () => {
            const s = activeGames.get(chatId);
            if (!s || s.phase !== 'JOINING') return;

            if (s.players.size === 0) {
                await sock.sendMessage(chatId, {
                    text:
                        `\n╔══════════════════════════════╗\n` +
                        `║  💀  A N N U L A T I O N  💀  ║\n` +
                        `╚══════════════════════════════╝\n\n` +
                        `*Personne n'a osé rejoindre Konoha.*\n` +
                        `_Même les Genin ont plus de courage._ 😤`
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
//  COMMANDE  .ns  —  Démarre manuellement
// ════════════════════════════════════════════════════════════════════════════
export const ns = {
    command: 'ns',
    category: 'games',
    description: 'Lance le Naruto Quiz immédiatement',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const state  = activeGames.get(chatId);

        if (!state) {
            return sock.sendMessage(chatId, {
                text: `💀 *Aucun tournoi en cours.* Lance \`.naruto\` d'abord.`
            });
        }
        if (state.phase !== 'JOINING') {
            return sock.sendMessage(chatId, {
                text: `🍃 *Le tournoi est déjà lancé !* Impossible de l'interrompre.`
            });
        }
        if (state.players.size === 0) {
            return sock.sendMessage(chatId, {
                text: `💀 *Aucun ninja inscrit.* Tape \`nr\` d'abord.`
            });
        }

        clearTimeout(state.joinTimeout);
        await startTournament(sock, chatId);
    }
};

// ════════════════════════════════════════════════════════════════════════════
//  COMMANDE  .nst  —  Arrête le tournoi
// ════════════════════════════════════════════════════════════════════════════
export const nst = {
    command: 'nst',
    category: 'games',
    description: 'Arrête le Naruto Quiz en cours',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const state  = activeGames.get(chatId);

        if (!state) {
            return sock.sendMessage(chatId, {
                text: `🍃 *Aucun tournoi Naruto en cours dans ce village.*`
            });
        }

        clearTimeout(state.roundTimer);
        clearTimeout(state.joinTimeout);

        await sock.sendMessage(chatId, {
            text:
                `\n╔══════════════════════════════╗\n` +
                `║  ⚠️   T O U R N O I  A R R Ê T É  ⚠️   ║\n` +
                `╚══════════════════════════════╝\n\n` +
                `🌑 *Le tournoi Naruto a été interrompu par un admin.*\n` +
                `_L'Akatsuki a perturbé l'épreuve..._ 👻\n\n` +
                `_Tape \`.naruto\` pour recommencer quand tu veux._`
        });

        if (state.gameListener) sock.ev.off('messages.upsert', state.gameListener);
        activeGames.delete(chatId);
    }
};

export default naruto;
