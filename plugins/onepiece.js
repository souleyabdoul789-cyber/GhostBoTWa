import fs from 'fs';

// ═══════════════════════════════════════════════════════════════════════════
//   ░▒▓█  O N E  P I E C E  Q U I Z  —  Shishishi !  █▓▒░
//   La Route du Roi des Pirates — Qui connaît vraiment le Grand Line ?
// ═══════════════════════════════════════════════════════════════════════════

const activeGames = new Map();

const TOTAL_ROUNDS   = 10;
const ANSWER_SECONDS = 20;

// ── Textes thématiques ───────────────────────────────────────────────────────

const OP_OATH = [
    `🌊 *Les vagues du Grand Line murmurent ton nom...*`,
    ``,
    `_Sur cette mer où les rêves et la mort se côtoient,_`,
    `_un garçon au chapeau de paille a levé le poing_`,
    `_et promis au monde entier qu'il deviendrait_`,
    `_le Roi des Pirates._`,
    ``,
    `*— Monkey D. Luffy, bras tendu vers l'horizon*`,
    ``,
    `🏴‍☠️ *Le Siècle du Vide attend d'être déchiffré.*`,
    `⚓ *Prouve que tu mérites de naviguer sur le Thousand Sunny.*`,
].join('\n');

const WIN_PHRASES = [
    `🏴‍☠️ Shishishi ! Ce marin connaît le Grand Line comme sa poche ! ⚓`,
    `🌊 Le Ghost des Pirates approuve — ce nakama est digne du Chapeau de Paille. 🍖`,
    `⚡ Aussi précis que le Rokuougan de Rob Lucci — réponse parfaite ! 🔥`,
    `🌀 Le Gomu Gomu no Pistol de la connaissance a tout déchiré ! 🏴‍☠️`,
    `👁️ Même Silvers Rayleigh hocherait la tête. Ce pirate voit tout. ⚓`,
    `🔥 Roger lui-même aurait ri de joie — SHISHISHI ! 🌊`,
    `⚓ Ce nakama porte la volonté de D. dans son savoir ! 🏴‍☠️`,
    `💎 Même la Ponéglyphe de l'Histoire Réelle n'a pas de secrets pour toi !`,
];

const LOSE_PHRASES = [
    `💀 Même un Marine de base de l'Île Cactus savait ça... Décevant.`,
    `🌊 Les vagues du Grand Line t'ont englouti. Rentre à East Blue.`,
    `👻 Aokiji ricane depuis sa bicyclette. Quelle ignorance.`,
    `😶 Buggy le Clown ferait mieux que vous. Honte absolue.`,
    `💀 Même Coby à ses débuts — celui qui pleurait sur un bateau pirate — savait ça.`,
    `🌑 La brume de Florian Triangle vous a avalés avant la question.`,
    `😤 Zoro vous ferait faire mille fentes pour cette erreur.`,
    `⚓ Le Gorosei vient de rayer votre nom de l'histoire du monde.`,
];

const TRANSITIONS = [
    `🌊 _Les vagues du Nouveau Monde annoncent la prochaine épreuve..._`,
    `⚓ _L'ancre du Thousand Sunny remonte vers le prochain défi..._`,
    `🔥 _La Volonté de D. forge la prochaine question..._`,
    `🌀 _Le Gear Fifth pulse vers le prochain test..._`,
    `👁️ _Le Haki de l'Observation perçoit la prochaine question..._`,
    `🏴‍☠️ _Les Empereurs préparent la prochaine épreuve..._`,
    `💀 _Le Gouvernement Mondial classe la prochaine question Top Secret..._`,
    `🍖 _Luffy mange son 47e morceau de viande en attendant la suite..._`,
];

const RANK_TITLES = [
    { min: 10, title: '🔴 *ROI DES PIRATES* — Conquérant du Grand Line' },
    { min: 8,  title: '⚡ *YONKO* — Empereur des Mers' },
    { min: 6,  title: '🏴‍☠️ *SHICHIBUKAI* — Corsaire de Légende' },
    { min: 4,  title: '⚓ *SUPERNOVA* — Pirate en devenir' },
    { min: 2,  title: '🌊 *PIRATE ORDINAIRE* — Il reste du chemin' },
    { min: 0,  title: '💀 *MARINE RECRUE* — Retourne à East Blue' },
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

    // ── Annonce du round ─────────────────────────────────────────────
    await sock.sendMessage(chatId, {
        text:
            `\n╔══════════════════════════╗\n` +
            `║  🏴‍☠️  É P R E U V E  ${String(state.round).padStart(2,'0')}  /  ${TOTAL_ROUNDS}  🏴‍☠️  ║\n` +
            `╚══════════════════════════╝\n`
    });
    await sleep(700);

    // ── Question ─────────────────────────────────────────────────────
    await sock.sendMessage(chatId, {
        text:
            `⚓ *ONE PIECE QUIZ*\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n` +
            `❓ *${q.question}*\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `🅰️  ${q.options.A}\n` +
            `🅱️  ${q.options.B}\n` +
            `🇨  ${q.options.C}\n` +
            `🇩  ${q.options.D}\n\n` +
            `⏱️ *${ANSWER_SECONDS}s — Shishishi ! Tapez A, B, C ou D*`
    });

    // ── Timer unique ─────────────────────────────────────────────────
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
                `⚓ *ÉPREUVE ${state.round} — JUGÉE !*\n` +
                `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
                `✅ *${ca}* — ${ct}\n\n` +
                `🏴‍☠️ *${state.winner}* répond en premier !\n` +
                `📊 Score : *${score} / ${TOTAL_ROUNDS} pt*\n\n` +
                `_${rand(WIN_PHRASES)}_`
        });
    } else {
        await sock.sendMessage(chatId, {
            text:
                `╔═════ஜ۩۞۩ஜ═════╗\n` +
                `💀 *ÉPREUVE ${state.round} — AUCUN PIRATE !*\n` +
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
            `_Le Gouvernement Mondial efface vos noms de l'histoire._ 😤\n\n` +
            `📊 *Classement final* :\n━━━━━━━━━━━━━━━━━━━━━━\n${podium}\n━━━━━━━━━━━━━━━━━━━━━━`;
    } else if (isTie) {
        finalMsg =
            `\n╔══════════════════════════════╗\n` +
            `║  ⚖️   F I N  D U  T O U R N O I  ⚖️   ║\n` +
            `╚══════════════════════════════╝\n\n` +
            `⚡ *Égalité parfaite !*\n` +
            `_Même le Haki de l'Observation ne peut les départager..._\n\n` +
            `📊 *Classement final* :\n━━━━━━━━━━━━━━━━━━━━━━\n${podium}\n━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `_Une revanche s'impose. Le Grand Line n'a pas fini !_ 🌊`;
    } else {
        finalMsg =
            `\n╔══════════════════════════════╗\n` +
            `║  🏆  F I N  D U  T O U R N O I  🏆  ║\n` +
            `╚══════════════════════════════╝\n\n` +
            `🌊 *La mer a choisi son Roi des Pirates !*\n\n` +
            `╔═════ஜ۩۞۩ஜ═════╗\n` +
            `🏆 *${top.name}*\n` +
            `⚓ *${top.score} / ${TOTAL_ROUNDS} épreuves maîtrisées*\n` +
            `${getRank(top.score)}\n` +
            `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
            `📊 *Classement final* :\n━━━━━━━━━━━━━━━━━━━━━━\n${podium}\n━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `_"Je deviendrai le Roi des Pirates !"_\n` +
            `_— Monkey D. Luffy_ 🏴‍☠️`;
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
        .map((p, i) => `   ${i + 1}. 🏴‍☠️ *${p.name}*`)
        .join('\n');

    await sock.sendMessage(chatId, {
        text:
            `\n╔══════════════════════════════╗\n` +
            `║  ⚓  L E  T O U R N O I  C O M M E N C E  ⚓  ║\n` +
            `╚══════════════════════════════╝\n\n` +
            `${OP_OATH}\n\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n` +
            `👥 *${state.players.size} pirate(s) engagé(s)* :\n${playerList}\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `🎯 *${TOTAL_ROUNDS} épreuves — ${ANSWER_SECONDS}s par question*\n` +
            `🏆 *Seul le vrai fan de One Piece atteindra Laugh Tale.*\n\n` +
            `_Que la Volonté de D. guide tes réponses !_ 🔥`
    });
    await sleep(3000);
    launchRound(sock, chatId);
}

// ════════════════════════════════════════════════════════════════════════════
//  COMMANDE  .op  —  Ouvre l'inscription
// ════════════════════════════════════════════════════════════════════════════
export const op = {
    command: 'op',
    category: 'games',
    description: 'Lance le One Piece Quiz — Prouve que tu connais le Grand Line !',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;

        if (activeGames.has(chatId)) {
            return sock.sendMessage(chatId, {
                text:
                    `🏴‍☠️ *Un tournoi One Piece est déjà en cours !*\n\n` +
                    `👉 Tape \`op\` pour rejoindre l'équipage.\n` +
                    `👉 Tape \`ops\` pour stopper si nécessaire.`
            });
        }

        let questions = [];
        try {
            questions = JSON.parse(fs.readFileSync('./onepiece_db.json', 'utf-8'));
        } catch (e) {
            return sock.sendMessage(chatId, {
                text: `💀 *Erreur* : onepiece_db.json introuvable.\n_Le Gouvernement Mondial a classifié la base de données..._ 🌊`
            });
        }

        await sock.sendMessage(chatId, {
            text:
                `\n╔══════════════════════════════╗\n` +
                `║  🏴‍☠️  O N E  P I E C E  Q U I Z  🏴‍☠️  ║\n` +
                `║  La Route vers Laugh Tale s'ouvre  ║\n` +
                `╚══════════════════════════════╝\n\n` +
                `${OP_OATH}\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n` +
                `🎯 *${TOTAL_ROUNDS} épreuves — ${ANSWER_SECONDS}s chacune*\n` +
                `📚 *${questions.length} questions dans la base*\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
                `👉 Tape \`op\` pour rejoindre l'équipage\n` +
                `👉 Tape \`ops\` pour stopper le tournoi\n` +
                `👉 Tape \`opn\` pour voir ton niveau\n\n` +
                `⏱️ _Inscription ouverte 60 secondes..._\n` +
                `🌊 _Shishishi !_`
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
            const pushName = msg.pushName || `Pirate #${sender.slice(-4)}`;
            const rawText  = msg.message.conversation
                || msg.message.extendedTextMessage?.text
                || msg.message.imageMessage?.caption
                || '';
            const text = rawText.trim().toLowerCase();

            // ─ op : rejoindre ───────────────────────────────────────────
            if (s.phase === 'JOINING' && text === 'op') {
                if (!s.players.has(sender)) {
                    s.players.set(sender, { name: pushName, score: 0 });
                    const n = s.players.size;
                    await sock.sendMessage(chatId, {
                        text:
                            `╔═════ஜ۩۞۩ஜ═════╗\n` +
                            `  🏴‍☠️ NAKAMA #${n} A REJOINT L'ÉQUIPAGE 🏴‍☠️\n` +
                            `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
                            `🍖 *${pushName}* est monté à bord du Thousand Sunny !\n\n` +
                            `_"Peu importe combien de fois je tombe,_\n` +
                            `_je me relèverai toujours."_\n\n` +
                            `🌊 *Que la Volonté de D. te guide, nakama !* 🏴‍☠️`
                    }, { quoted: msg });
                } else {
                    await sock.sendMessage(chatId, {
                        text: `🏴‍☠️ *${pushName}*, tu fais déjà partie de l'équipage du Chapeau de Paille !`
                    }, { quoted: msg });
                }
                return;
            }

            // ─ opn : voir son niveau / classement ──────────────────────
            if (text === 'opn') {
                const playerData = s.players.get(sender);
                if (!playerData) {
                    await sock.sendMessage(chatId, {
                        text: `🌊 *${pushName}*, tu n'as pas encore rejoint le tournoi !\nTape \`op\` pour embarquer.`
                    }, { quoted: msg });
                    return;
                }
                const sb = buildScoreboard(s.players);
                const myRank = getRank(playerData.score);
                await sock.sendMessage(chatId, {
                    text:
                        `╔═════ஜ۩۞۩ஜ═════╗\n` +
                        `⚓ *NIVEAU DE ${pushName.toUpperCase()}*\n` +
                        `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
                        `🏴‍☠️ Score : *${playerData.score} / ${s.phase === 'PLAYING' ? state.round : TOTAL_ROUNDS} pt*\n` +
                        `${myRank}\n\n` +
                        (sb
                            ? `📊 *Classement actuel* :\n━━━━━━━━━━━━━━━━━━━━━━\n${sb}\n━━━━━━━━━━━━━━━━━━━━━━`
                            : `_Aucun point marqué pour l'instant..._ 💀`)
                }, { quoted: msg });
                return;
            }

            // ─ ops : arrêt forcé ────────────────────────────────────────
            if (text === 'ops') {
                clearTimeout(s.roundTimer);
                clearTimeout(s.joinTimeout);
                await sock.sendMessage(chatId, {
                    text:
                        `\n╔══════════════════════════════╗\n` +
                        `║  ⚠️   T O U R N O I  A R R Ê T É  ⚠️   ║\n` +
                        `╚══════════════════════════════╝\n\n` +
                        `🌑 *Le tournoi One Piece a été interrompu.*\n` +
                        `_Le Gouvernement Mondial a classifié l'épreuve..._ 🌊`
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
                        `*Personne n'a osé monter à bord.*\n` +
                        `_Même Buggy le Clown avait plus de courage._ 😤`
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
//  COMMANDE  .ops  —  Arrête le tournoi
// ════════════════════════════════════════════════════════════════════════════
export const ops = {
    command: 'ops',
    category: 'games',
    description: 'Arrête le One Piece Quiz en cours',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const state  = activeGames.get(chatId);

        if (!state) {
            return sock.sendMessage(chatId, {
                text: `🏴‍☠️ *Aucun tournoi One Piece en cours dans ce port.*`
            });
        }

        clearTimeout(state.roundTimer);
        clearTimeout(state.joinTimeout);

        await sock.sendMessage(chatId, {
            text:
                `\n╔══════════════════════════════╗\n` +
                `║  ⚠️   T O U R N O I  A R R Ê T É  ⚠️   ║\n` +
                `╚══════════════════════════════╝\n\n` +
                `🌑 *Le tournoi One Piece a été interrompu par un admin.*\n` +
                `_Le Gouvernement Mondial a classifié l'épreuve..._ 🌊\n\n` +
                `_Tape \`.op\` pour recommencer quand tu veux._`
        });

        if (state.gameListener) sock.ev.off('messages.upsert', state.gameListener);
        activeGames.delete(chatId);
    }
};

// ════════════════════════════════════════════════════════════════════════════
//  COMMANDE  .opn  —  Voir son niveau
// ════════════════════════════════════════════════════════════════════════════
export const opn = {
    command: 'opn',
    category: 'games',
    description: 'Voir son niveau et le classement One Piece',
    async handler(sock, message, args, context) {
        const chatId   = context.chatId || message.key.remoteJid;
        const state    = activeGames.get(chatId);
        const rawJid   = message.key.participant || message.key.remoteJid || '';
        const sender   = bareJid(rawJid);
        const pushName = message.pushName || `Pirate #${sender.slice(-4)}`;

        if (!state) {
            return sock.sendMessage(chatId, {
                text: `🌊 *Aucun tournoi en cours.* Lance \`.op\` pour démarrer.`
            });
        }

        const playerData = state.players.get(sender);
        if (!playerData) {
            return sock.sendMessage(chatId, {
                text: `🏴‍☠️ *${pushName}*, tu n'es pas dans le tournoi !\nTape \`op\` pour rejoindre l'équipage.`
            });
        }

        const sb     = buildScoreboard(state.players);
        const myRank = getRank(playerData.score);

        await sock.sendMessage(chatId, {
            text:
                `╔═════ஜ۩۞۩ஜ═════╗\n` +
                `⚓ *NIVEAU DE ${pushName.toUpperCase()}*\n` +
                `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
                `🏴‍☠️ Score : *${playerData.score} / ${state.round} pt*\n` +
                `${myRank}\n\n` +
                (sb
                    ? `📊 *Classement actuel* :\n━━━━━━━━━━━━━━━━━━━━━━\n${sb}\n━━━━━━━━━━━━━━━━━━━━━━`
                    : `_Aucun point marqué pour l'instant..._ 💀`)
        });
    }
};

export default op;
