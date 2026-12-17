import fs from 'fs';

// ═══════════════════════════════════════════════════════════════════════════
//   ░▒▓█  D A R K  M O O N  Q U I Z  —  La Lune Noire Juge  █▓▒░
//   Tout le groupe joue — Élimination — Stats cumulées permanentes
// ═══════════════════════════════════════════════════════════════════════════

// activeGames  : chatId → state
// groupStats   : chatId → Map(sender → { name, totalPoints, wins, played, eliminations })
const activeGames = new Map();
const groupStats  = new Map();

const TOTAL_ROUNDS   = 10;
const ANSWER_SECONDS = 30;
const JOIN_SECONDS   = 60;   // fenêtre d'auto-inscription

// ─────────────────────────────────────────────────────────────────────────────
//  TEXTES THÉMATIQUES
// ─────────────────────────────────────────────────────────────────────────────
const DRM_OATH = [
    `🌑 *La Lune Noire s'éveille au-dessus du monde...*`,
    ``,
    `_Dans les ténèbres entre les étoiles,_`,
    `_là où la lumière hésite et recule,_`,
    `_les secrets de Dark Moon attendent d'être révélés._`,
    ``,
    `*"Seul celui qui embrasse l'obscurité peut voir la vérité."*`,
    ``,
    `🌕 *La Lune observe. Elle n'oublie jamais.*`,
    `🖤 *Réponds juste — ou sois consumé par les ténèbres.*`,
].join('\n');

const WIN_PHRASES = [
    `🌑 *La Lune Noire approuve.* Tu vois dans l'obscurité. 🖤`,
    `🌕 Réponse parfaite — les étoiles s'inclinent devant toi.`,
    `🖤 *L'Ombre te couronne.* Digne enfant de la Lune Noire.`,
    `⭐ Même les gardiens des ténèbres n'auraient pas répondu plus vite.`,
    `🌑 La Lune Noire grave ton nom dans les étoiles. Bien joué.`,
    `🌒 *OMBRE ACTIVÉE* — ta réponse était instinctive et parfaite.`,
    `🖤 Les ténèbres chuchotent ton nom avec respect. Impressionnant.`,
    `🌕 La lumière de la Lune te guide vers la victoire.`,
];

const ELIM_PHRASES = [
    `🌑 *ÉLIMINÉ.* La Lune Noire te rejette dans les ténèbres.`,
    `😤 *"Pathétique..."* — La Lune tourne le dos à ta ignorance.`,
    `🕳️ L'obscurité t'a englouti avant même la réponse.`,
    `👻 Les étoiles rient de toi. *Éliminé.*`,
    `😶 Même une âme perdue dans les ténèbres savait ça.`,
    `🔴 *LUMIÈRE ÉTEINTE.* Tu n'appartiens pas à Dark Moon.`,
    `💀 La Lune Noire efface ton ombre. *Dehors.*`,
    `😤 Retourne dans la lumière — tu n'es pas prêt pour les ténèbres.`,
];

const ELIM_WATCH_PHRASES = [
    `🌑 _{name}_ observe depuis les ténèbres... mais reste éliminé.`,
    `🖤 Bonne réponse _{name}_ ! ...la Lune Noire ne ressuscite pas les éliminés.`,
    `🌕 Le fantôme de _{name}_ connaissait la réponse. Trop tard.`,
    `😤 _{name}_ crie la bonne réponse depuis l'obscurité. Inutile.`,
    `🌑 _{name}_ aurait survécu... sous une autre lune.`,
];

const NO_ANSWER_PHRASES = [
    `⏱️ *TEMPS ÉCOULÉ.* Personne n'a répondu — la Lune Noire est déçue.`,
    `🖤 30 secondes. Silence. *"Tous perdus dans les ténèbres."*`,
    `🌑 Aucun guerrier n'a osé répondre. L'obscurité vous consume.`,
    `🌕 La Lune attendait... en vain. *Décevant.*`,
];

const TRANSITIONS = [
    `🌑 _La Lune Noire forge la prochaine épreuve dans les ténèbres..._`,
    `🖤 _Les étoiles murmurent la prochaine question..._`,
    `🌕 _L'ombre s'étend vers le prochain défi..._`,
    `⭐ _La Lune observe et prépare le prochain jugement..._`,
    `🌑 _Les ténèbres calculent... prochaine question en cours..._`,
    `🖤 _Le clair de lune éclaire la prochaine épreuve..._`,
];

const RANK_TITLES = [
    { min: 50, title: '🌑 *SEIGNEUR DE LA LUNE NOIRE* — Maître absolu des ténèbres' },
    { min: 30, title: '🌕 *GARDIEN DE L\'OMBRE* — Élu de la Lune Noire' },
    { min: 15, title: '⭐ *CHEVALIER NOCTURNE* — Digne des ténèbres' },
    { min: 8,  title: '🌒 *CHASSEUR D\'OMBRES* — En progression' },
    { min: 3,  title: '🌓 *APPRENTI LUNAIRE* — Début du chemin' },
    { min: 0,  title: '☀️ *ÂME DE LUMIÈRE* — Pas encore prêt pour Dark Moon' },
];

// ─────────────────────────────────────────────────────────────────────────────
//  UTILS
// ─────────────────────────────────────────────────────────────────────────────
function bareJid(jid = '') { return (jid || '').split('@')[0].split(':')[0]; }
function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function sleep(ms) { return new Promise(res => setTimeout(res, ms)); }

function getRank(totalPoints) {
    for (const r of RANK_TITLES) { if (totalPoints >= r.min) return r.title; }
    return RANK_TITLES[RANK_TITLES.length - 1].title;
}

// Enregistre ou récupère les stats permanentes d'un joueur dans le groupe
function ensureStats(chatId, sender, name) {
    if (!groupStats.has(chatId)) groupStats.set(chatId, new Map());
    const map = groupStats.get(chatId);
    if (!map.has(sender)) {
        map.set(sender, { name, totalPoints: 0, wins: 0, played: 0, eliminations: 0 });
    } else if (name) {
        map.get(sender).name = name; // refresh du nom
    }
    return map.get(sender);
}

// Ajoute les points de la partie aux stats permanentes
function addPointsToStats(chatId, sender, name, pointsGained, eliminated, won) {
    const st = ensureStats(chatId, sender, name);
    st.totalPoints += pointsGained;
    st.played      += 1;
    if (eliminated) st.eliminations += 1;
    if (won)        st.wins += 1;
}

function getActivePlayers(state) {
    return [...state.players.values()].filter(p => !p.eliminated);
}

// ─────────────────────────────────────────────────────────────────────────────
//  MOTEUR DE JEU
// ─────────────────────────────────────────────────────────────────────────────

async function startTournament(sock, chatId) {
    const state = activeGames.get(chatId);
    if (!state) return;
    clearTimeout(state.joinTimeout);
    state.phase = 'PLAYING';

    const playerList = [...state.players.values()]
        .map((p, i) => `   ${i + 1}. 🌑 *${p.name}*`)
        .join('\n');

    await sock.sendMessage(chatId, {
        text:
            `\n╔══════════════════════════════╗\n` +
            `║  🌑  T O U R N O I  L A N C É  🌑  ║\n` +
            `╚══════════════════════════════╝\n\n` +
            `${DRM_OATH}\n\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n` +
            `👥 *${state.players.size} joueur(s) engagé(s)* :\n${playerList}\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `🎯 *${TOTAL_ROUNDS} épreuves — ${ANSWER_SECONDS}s par question*\n` +
            `⚠️  *Mauvaise réponse = ÉLIMINATION définitive*\n` +
            `🏆  *Points cumulés dans le classement du groupe*\n` +
            `💀  *1 seul survivant → victoire immédiate*\n\n` +
            `_Que la Lune Noire guide tes réponses !_ 🖤`
    });
    await sleep(3000);
    launchRound(sock, chatId);
}

// ─────────────────────────────────────────────────────────────────────────────

async function launchRound(sock, chatId) {
    const state = activeGames.get(chatId);
    if (!state) return;

    state.round++;
    state.roundFinished = false;
    state.endingRound   = false;
    state.roundAnswered = new Set();

    // Pioche une question non utilisée
    const available = state.questions.map((_, i) => i).filter(i => !state.usedQuestions.has(i));
    const pool = available.length > 0 ? available : state.questions.map((_, i) => i);
    const idx  = pool[Math.floor(Math.random() * pool.length)];
    state.usedQuestions.add(idx);
    state.currentQuestion = state.questions[idx];
    const q = state.currentQuestion;

    const active    = getActivePlayers(state);
    const activeStr = active.map(p => `🌑 *${p.name}*`).join('  |  ');

    await sock.sendMessage(chatId, {
        text:
            `\n╔══════════════════════════╗\n` +
            `║  🌑  É P R E U V E  ${String(state.round).padStart(2, '0')}  /  ${TOTAL_ROUNDS}  🌑  ║\n` +
            `╚══════════════════════════╝\n\n` +
            `👥 *Encore en jeu* : ${activeStr}\n`
    });
    await sleep(700);

    await sock.sendMessage(chatId, {
        text:
            `🌑 *DARK MOON QUIZ*\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n` +
            `❓ *${q.question}*\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `🅰️  ${q.options.A}\n` +
            `🅱️  ${q.options.B}\n` +
            `🇨  ${q.options.C}\n` +
            `🇩  ${q.options.D}\n\n` +
            `⏱️ *${ANSWER_SECONDS}s pour répondre — tape A, B, C ou D*\n` +
            `🖤 _Mauvaise réponse = élimination_`
    });

    state.roundTimer = setTimeout(() => triggerTimeOut(sock, chatId), ANSWER_SECONDS * 1000);
}

// ─────────────────────────────────────────────────────────────────────────────

async function triggerTimeOut(sock, chatId) {
    const state = activeGames.get(chatId);
    if (!state || state.endingRound) return;
    state.endingRound = true; state.roundFinished = true;
    clearTimeout(state.roundTimer);

    const ca = state.currentQuestion.answer;
    const ct = state.currentQuestion.options[ca];

    await sock.sendMessage(chatId, {
        text:
            `╔═════ஜ۩۞۩ஜ═════╗\n` +
            `⏱️ *TEMPS ÉCOULÉ — ÉPREUVE ${state.round}*\n` +
            `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
            `✅ La bonne réponse était *${ca}* — ${ct}\n\n` +
            `_${rand(NO_ANSWER_PHRASES)}_`
    });
    await proceedAfterRound(sock, chatId);
}

// ─────────────────────────────────────────────────────────────────────────────

async function proceedAfterRound(sock, chatId) {
    const state  = activeGames.get(chatId);
    if (!state) return;
    const active = getActivePlayers(state);

    if (active.length === 1) { await sleep(1000); await endGame(sock, chatId, active[0]); return; }
    if (active.length === 0) { await sleep(1000); await endGame(sock, chatId, null); return; }
    if (state.round >= TOTAL_ROUNDS) { await sleep(1000); await endGame(sock, chatId, null); return; }

    await sleep(1200);
    await sock.sendMessage(chatId, { text: rand(TRANSITIONS) });
    await sleep(2500);
    launchRound(sock, chatId);
}

// ─────────────────────────────────────────────────────────────────────────────

async function endGame(sock, chatId, forcedWinner) {
    const state = activeGames.get(chatId);
    if (!state) return;

    const allPlayers = [...state.players.values()].sort((a, b) => b.score - a.score);
    const survivors  = allPlayers.filter(p => !p.eliminated);
    const winner     = forcedWinner || (survivors.length > 0 ? survivors[0] : null);

    // ── Mise à jour des stats permanentes du groupe ──────────────────────
    for (const p of allPlayers) {
        const isWinner   = winner && p.jid === winner.jid;
        const eliminated = p.eliminated;
        addPointsToStats(chatId, p.jid, p.name, p.score, eliminated, isWinner);
    }

    // ── Podium de la partie ───────────────────────────────────────────────
    const podium = allPlayers.map((p, i) => {
        const medal  = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `   ${i + 1}.`;
        const bar    = '▓'.repeat(p.score) + '░'.repeat(TOTAL_ROUNDS - p.score);
        const status = p.eliminated ? '☠️' : '✅';
        return `${medal} ${status} *${p.name}*\n     [${bar}] ${p.score}pt`;
    }).join('\n\n');

    // ── Top 3 du classement permanent ────────────────────────────────────
    const statsMap = groupStats.get(chatId);
    let top3Block  = '';
    if (statsMap && statsMap.size > 0) {
        const sorted = [...statsMap.values()].sort((a, b) => b.totalPoints - a.totalPoints).slice(0, 3);
        const top3   = sorted.map((p, i) => {
            const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉';
            return `${medal} *${p.name}* — ${p.totalPoints}pts cumulés`;
        }).join('\n');
        top3Block = `\n━━━━━━━━━━━━━━━━━━━━━━\n🏆 *TOP 3 DU GROUPE*\n━━━━━━━━━━━━━━━━━━━━━━\n${top3}\n`;
    }

    let finalMsg = '';
    if (!winner) {
        finalMsg =
            `\n╔══════════════════════════════╗\n` +
            `║  🌑  T O U S  É L I M I N É S  🌑  ║\n` +
            `╚══════════════════════════════╝\n\n` +
            `_La Lune Noire juge : personne n'était digne._\n` +
            `_Les ténèbres vous ont tous consumés._ 🖤\n\n` +
            `📊 *Résultats* :\n━━━━━━━━━━━━━━━━━━━━━━\n${podium}\n` +
            `${top3Block}`;
    } else if (forcedWinner) {
        finalMsg =
            `\n╔══════════════════════════════╗\n` +
            `║  🌕  D E R N I E R  S U R V I V A N T  🌕  ║\n` +
            `╚══════════════════════════════╝\n\n` +
            `🌑 *Tous les autres ont été consumés par les ténèbres !*\n\n` +
            `╔═════ஜ۩۞۩ஜ═════╗\n` +
            `🌕 *${winner.name}* — VAINQUEUR\n` +
            `🖤 Score : *${winner.score} pt*\n` +
            `${getRank(winner.score)}\n` +
            `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
            `📊 *Résultats* :\n━━━━━━━━━━━━━━━━━━━━━━\n${podium}\n` +
            `${top3Block}\n` +
            `_"Seul celui qui embrasse l'obscurité peut voir la vérité."_ 🌑`;
    } else {
        finalMsg =
            `\n╔══════════════════════════════╗\n` +
            `║  🌕  F I N  D U  T O U R N O I  🌕  ║\n` +
            `╚══════════════════════════════╝\n\n` +
            `🌑 *La Lune Noire a désigné son champion !*\n\n` +
            `╔═════ஜ۩۞۩ஜ═════╗\n` +
            `🌕 *${winner.name}* — CHAMPION\n` +
            `🖤 Score : *${winner.score} / ${TOTAL_ROUNDS} pt*\n` +
            `${getRank(winner.score)}\n` +
            `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
            `📊 *Résultats* :\n━━━━━━━━━━━━━━━━━━━━━━\n${podium}\n` +
            `${top3Block}\n` +
            `_"La Lune observe. Elle n'oublie jamais."_ 🌑`;
    }

    await sock.sendMessage(chatId, { text: finalMsg });
    if (state.gameListener) sock.ev.off('messages.upsert', state.gameListener);
    activeGames.delete(chatId);
}

// ─────────────────────────────────────────────────────────────────────────────
//  COMMANDE  .drm  — Démarre + inscriptions auto 60s
// ─────────────────────────────────────────────────────────────────────────────
export const drm = {
    command: 'drm',
    category: 'games',
    description: 'Lance le Dark Moon Quiz — tout le groupe est auto-inscrit en 60s',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;

        if (activeGames.has(chatId)) {
            return sock.sendMessage(chatId, {
                text:
                    `🌑 *Un tournoi Dark Moon est déjà en cours !*\n\n` +
                    `👉 Envoie n'importe quel message pour être inscrit.\n` +
                    `👉 Tape \`dmt\` pour arrêter.`
            });
        }

        let questions = [];
        try { questions = JSON.parse(fs.readFileSync('./darkmoon_db.json', 'utf-8')); }
        catch (e) {
            return sock.sendMessage(chatId, {
                text: `🌑 *Erreur* : darkmoon_db.json introuvable. La Lune Noire est en sommeil.`
            });
        }

        await sock.sendMessage(chatId, {
            text:
                `\n╔══════════════════════════════╗\n` +
                `║  🌑  D A R K  M O O N  Q U I Z  🌑  ║\n` +
                `║  Inscriptions Auto — ${JOIN_SECONDS}s  ║\n` +
                `╚══════════════════════════════╝\n\n` +
                `${DRM_OATH}\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n` +
                `🎯 *${TOTAL_ROUNDS} épreuves — ${ANSWER_SECONDS}s par question*\n` +
                `⚠️  *Mauvaise réponse = ÉLIMINATION*\n` +
                `👥  *Envoie n'importe quel message pour être inscrit !*\n` +
                `🏆  *Tes points sont cumulés dans le classement du groupe*\n` +
                `📚  *${questions.length} questions dans la base*\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
                `🌑 _${JOIN_SECONDS}s pour rejoindre — écris quelque chose !_\n` +
                `👉 Tape \`dmt\` pour annuler\n\n` +
                `🖤 _La Lune Noire vous observe..._`
        });

        const state = {
            phase: 'JOINING',
            players: new Map(),           // sender → { name, jid, score, eliminated }
            currentQuestion: null,
            round: 0,
            roundFinished: false,
            endingRound: false,
            roundAnswered: new Set(),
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
            const pushName = msg.pushName || `Ombre#${sender.slice(-4)}`;
            const rawText  = msg.message.conversation
                || msg.message.extendedTextMessage?.text
                || msg.message.imageMessage?.caption || '';
            const text = rawText.trim().toLowerCase();

            // ── Stop dmt ─────────────────────────────────────────────────
            if (text === 'dmt') {
                clearTimeout(s.roundTimer); clearTimeout(s.joinTimeout);
                await sock.sendMessage(chatId, {
                    text:
                        `\n╔══════════════════════════════╗\n` +
                        `║  ⚠️   T O U R N O I  A N N U L É  ⚠️   ║\n` +
                        `╚══════════════════════════════╝\n\n` +
                        `🌑 *Tournoi Dark Moon annulé.*\n` +
                        `_La Lune Noire retourne dans l'obscurité..._ 🖤`
                });
                if (s.gameListener) sock.ev.off('messages.upsert', s.gameListener);
                activeGames.delete(chatId); return;
            }

            // ── PHASE INSCRIPTION : tout message = inscription auto ───────
            if (s.phase === 'JOINING') {
                if (!s.players.has(sender)) {
                    s.players.set(sender, { name: pushName, jid: sender, score: 0, eliminated: false });
                    ensureStats(chatId, sender, pushName);
                    const n = s.players.size;
                    await sock.sendMessage(chatId, {
                        text:
                            `╔═════ஜ۩۞۩ஜ═════╗\n` +
                            `  🌑 OMBRE #${n} INSCRITE 🌑\n` +
                            `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
                            `🖤 *${pushName}* rejoint les ténèbres !\n` +
                            `_"La Lune Noire t'a choisi."_\n\n` +
                            `👥 *${n} joueur(s) inscrits*`
                    }, { quoted: msg });
                }
                return;
            }

            // ── PHASE JEU : réponses A/B/C/D ─────────────────────────────
            if (s.phase === 'PLAYING') {
                if (!['a', 'b', 'c', 'd'].includes(text)) return;
                if (s.roundFinished || s.endingRound || !s.currentQuestion) return;
                if (s.roundAnswered.has(sender)) return;
                s.roundAnswered.add(sender);

                const player     = s.players.get(sender);
                const correctLow = s.currentQuestion.answer.toLowerCase();
                const ca         = s.currentQuestion.answer;
                const ct         = s.currentQuestion.options[ca];

                // ── Joueur éliminé — surveille quand même ─────────────────
                if (player && player.eliminated) {
                    if (text === correctLow) {
                        await sock.sendMessage(chatId, {
                            text: rand(ELIM_WATCH_PHRASES).replace('{name}', player.name)
                        });
                    }
                    return;
                }

                // ── Joueur non inscrit — ignoré en phase jeu ──────────────
                if (!player) return;

                // ── BONNE RÉPONSE ─────────────────────────────────────────
                if (text === correctLow) {
                    if (s.endingRound) return;
                    s.endingRound = true; s.roundFinished = true;
                    clearTimeout(s.roundTimer);
                    player.score++;

                    await sock.sendMessage(chatId, {
                        text:
                            `╔═════ஜ۩۞۩ஜ═════╗\n` +
                            `🌕 *ÉPREUVE ${s.round} — JUGÉE !*\n` +
                            `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
                            `✅ *${ca}* — ${ct}\n\n` +
                            `🌑 *${player.name}* répond en premier !\n` +
                            `📊 Score partie : *${player.score} / ${TOTAL_ROUNDS} pt*\n\n` +
                            `_${rand(WIN_PHRASES)}_`
                    });
                    await proceedAfterRound(sock, chatId); return;
                }

                // ── MAUVAISE RÉPONSE → ÉLIMINATION ────────────────────────
                player.eliminated = true;
                await sock.sendMessage(chatId, {
                    text:
                        `╔═════ஜ۩۞۩ஜ═════╗\n` +
                        `🌑 *${player.name.toUpperCase()} — ÉLIMINÉ !*\n` +
                        `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
                        `❌ Tu as répondu *${text.toUpperCase()}* — La bonne réponse était *${ca}* : ${ct}\n\n` +
                        `_${rand(ELIM_PHRASES)}_\n\n` +
                        `👁️ _Tu peux encore répondre — mais la Lune Noire ne reviendra pas sur ta mort._ 🖤`
                }, { quoted: msg });

                // 1 seul survivant → victoire immédiate
                const active = getActivePlayers(s);
                if (active.length === 1 && !s.endingRound) {
                    s.endingRound = true; s.roundFinished = true;
                    clearTimeout(s.roundTimer);
                    await sleep(800);
                    await sock.sendMessage(chatId, {
                        text:
                            `🌕 *Il ne reste plus qu'une seule Ombre debout !*\n` +
                            `🌑 *${active[0].name}* est le dernier survivant de Dark Moon !`
                    });
                    await sleep(1500);
                    await endGame(sock, chatId, active[0]); return;
                }

                // Tous éliminés
                if (active.length === 0 && !s.endingRound) {
                    s.endingRound = true; s.roundFinished = true;
                    clearTimeout(s.roundTimer);
                    await sleep(500);
                    await sock.sendMessage(chatId, {
                        text: `🌑 *TOUTES LES OMBRES SONT ÉLIMINÉES.*\n_La Lune Noire vous a tous consumés._ 🖤`
                    });
                    await sleep(1500);
                    await endGame(sock, chatId, null);
                }
            }
        };

        state.gameListener = gameListener;
        sock.ev.on('messages.upsert', gameListener);

        // ── Timeout 60s — lance automatiquement ─────────────────────────
        state.joinTimeout = setTimeout(async () => {
            const s = activeGames.get(chatId);
            if (!s || s.phase !== 'JOINING') return;

            if (s.players.size === 0) {
                await sock.sendMessage(chatId, {
                    text:
                        `🌑 *Personne n'a rejoint les ténèbres.*\n` +
                        `_La Lune Noire se rendort... Lance \`.drm\` pour réessayer._ 🖤`
                });
                sock.ev.off('messages.upsert', s.gameListener);
                activeGames.delete(chatId); return;
            }

            await sock.sendMessage(chatId, {
                text: `⏱️ _Inscriptions terminées — *${s.players.size}* ombre(s) dans le Donjon. La Lune Noire se lève !_`
            });
            await startTournament(sock, chatId);
        }, JOIN_SECONDS * 1000);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
//  COMMANDE  .dmt  — Stopper
// ─────────────────────────────────────────────────────────────────────────────
export const dmt = {
    command: 'dmt',
    category: 'games',
    description: 'Arrête le Dark Moon Quiz en cours',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const state  = activeGames.get(chatId);
        if (!state) return sock.sendMessage(chatId, {
            text: `🌑 *Aucun tournoi Dark Moon en cours.*\nTape \`.drm\` pour démarrer.`
        });
        clearTimeout(state.roundTimer); clearTimeout(state.joinTimeout);
        await sock.sendMessage(chatId, {
            text:
                `\n╔══════════════════════════════╗\n` +
                `║  ⚠️   T O U R N O I  A N N U L É  ⚠️   ║\n` +
                `╚══════════════════════════════╝\n\n` +
                `🌑 *Tournoi annulé par un admin.*\n` +
                `_Tape \`.drm\` pour recommencer._ 🖤`
        });
        if (state.gameListener) sock.ev.off('messages.upsert', state.gameListener);
        activeGames.delete(chatId);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
//  COMMANDE  .dmg  — Stats du groupe — Top 3 + classement complet
// ─────────────────────────────────────────────────────────────────────────────
export const dmg = {
    command: 'dmg',
    category: 'games',
    description: 'Affiche les stats et classement Dark Moon du groupe',
    async handler(sock, message, args, context) {
        const chatId   = context.chatId || message.key.remoteJid;
        const rawJid   = message.key.participant || message.key.remoteJid || '';
        const sender   = bareJid(rawJid);
        const pushName = message.pushName || `Ombre#${sender.slice(-4)}`;
        const statsMap = groupStats.get(chatId);

        // Stats perso
        const myStats  = statsMap?.get(sender);
        const myBlock  = myStats
            ? `╔═════ஜ۩۞۩ஜ═════╗\n` +
              `🌑 *MON RANG — ${pushName.toUpperCase()}*\n` +
              `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
              `🏆 Points cumulés : *${myStats.totalPoints} pts*\n` +
              `🎮 Parties jouées  : *${myStats.played}*\n` +
              `🏅 Victoires       : *${myStats.wins}*\n` +
              `☠️ Éliminations    : *${myStats.eliminations}*\n` +
              `${getRank(myStats.totalPoints)}\n`
            : `_${pushName}, tu n'as pas encore joué dans ce groupe._\n`;

        if (!statsMap || statsMap.size === 0) {
            return sock.sendMessage(chatId, {
                text:
                    `\n╔══════════════════════════════╗\n` +
                    `║  📊  S T A T S  D A R K  M O O N  📊  ║\n` +
                    `╚══════════════════════════════╝\n\n` +
                    `${myBlock}\n` +
                    `_Aucune stat enregistrée dans ce groupe._\n` +
                    `_Lance \`.drm\` pour commencer !_ 🌑`
            });
        }

        const sorted = [...statsMap.values()].sort((a, b) => b.totalPoints - a.totalPoints);

        // ── TOP 3 podium ─────────────────────────────────────────────────
        const top3 = sorted.slice(0, 3).map((p, i) => {
            const medal  = i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉';
            const crown  = i === 0 ? ' 👑' : '';
            const survRate = p.played > 0
                ? Math.round(((p.played - p.eliminations) / p.played) * 100)
                : 0;
            return (
                `${medal}${crown} *${p.name}*\n` +
                `     🌑 *${p.totalPoints} points cumulés*\n` +
                `     🏅 ${p.wins} victoire(s)  🎮 ${p.played} partie(s)\n` +
                `     Survie : ${survRate}%  —  ${getRank(p.totalPoints)}`
            );
        }).join('\n\n');

        // ── Classement complet ────────────────────────────────────────────
        const fullBoard = sorted.map((p, i) => {
            const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `   ${i + 1}.`;
            return `${medal} *${p.name}* — *${p.totalPoints}pts* — ${p.wins}V/${p.played}P`;
        }).join('\n');

        await sock.sendMessage(chatId, {
            text:
                `\n╔══════════════════════════════╗\n` +
                `║  🌑  S T A T S  D A R K  M O O N  🌑  ║\n` +
                `╚══════════════════════════════╝\n\n` +
                `${myBlock}\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n` +
                `🌕 *TOP 3 DU GROUPE*\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
                `${top3}\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n` +
                `📋 *CLASSEMENT COMPLET*\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n` +
                `${fullBoard}\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n` +
                `_La Lune Noire enregistre tout. Chaque point, chaque défaite._ 🖤`
        });
    }
};

export default drm;
