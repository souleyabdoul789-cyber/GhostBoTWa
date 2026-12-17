import fs from 'fs';

// ═══════════════════════════════════════════════════════════════════════════
//   ░▒▓█  S O L O  L E V E L I N G  Q U I Z  —  ARISE !  █▓▒░
//   Système d'élimination — Minimum 2 joueurs — Seul le plus fort reste
// ═══════════════════════════════════════════════════════════════════════════

// activeGames  : chatId → state
// playerStats  : chatId → Map(sender → { name, wins, played, eliminations })
const activeGames = new Map();
const playerStats = new Map();

const TOTAL_ROUNDS    = 10;
const ANSWER_SECONDS  = 30;
const JOIN_SECONDS    = 60;

// ─────────────────────────────────────────────────────────────────────────────
//  TEXTES
// ─────────────────────────────────────────────────────────────────────────────
const SLV_OATH = [
    `🖤 *Le Système s'éveille dans les ténèbres...*`,
    ``,
    `_Dans un monde où les Portails déchirent la réalité,_`,
    `_un chasseur de rang E — le plus faible de tous —_`,
    `_a entendu une voix que nul autre ne pouvait entendre :_`,
    ``,
    `*"Tu as accompli les conditions pour accéder au Double Donjon."*`,
    ``,
    `_Sung Jin-Woo est mort. Et il est revenu._`,
    `_Plus fort. Plus sombre. Seul._`,
    ``,
    `💀 *Le Monarque des Ombres juge maintenant.*`,
    `⚔️ *Réponds juste — ou sois éliminé.*`,
].join('\n');

const WIN_PHRASES = [
    `💀 *ARISE !* — Le Monarque approuve. Tu mérites de servir. 🖤`,
    `⚔️ Igris lui-même hocherait la tête. Réponse parfaite.`,
    `🔮 Le Système te juge digne. *Rang S confirmé.*`,
    `👁️ Même les Monarques anciens n'auraient pas répondu plus vite.`,
    `🌑 Jin-Woo sourit depuis l'ombre. Tu connais son monde.`,
    `💎 Beru rugit d'approbation — *GRAAAAHH !*`,
    `🖤 Système : *COMPÉTENCE DÉBLOQUÉE — CONNAISSANCE ABSOLUE.*`,
    `⚡ Thomas Andre lui-même reconnaîtrait cette maîtrise.`,
];

const ELIM_PHRASES = [
    `☠️ *ÉLIMINÉ.* Le Système efface ton existence. Rang E confirmé.`,
    `💀 Même un gobelin de donjon rang F savait ça. *Dehors.*`,
    `🕳️ Le Portail t'a englouti. Retourne à Séoul en rang E.`,
    `👻 Kamish te dévorerait sans te regarder. *Éliminé.*`,
    `😤 Le Système : *QUÊTE ÉCHOUÉE. PÉNALITÉ : ÉLIMINATION.*`,
    `🌑 L'obscurité du Double Donjon t'a brisé. *Retire-toi.*`,
    `🔴 *GAME OVER.* Tu n'es pas prêt pour les donjons de rang D.`,
    `💀 Jin-Woo à rang E battrait toujours mieux que toi. *Éliminé.*`,
];

const ELIM_WATCH_PHRASES = [
    `👁️ _{name}_ observe depuis les ombres... mais reste éliminé.`,
    `💀 Bonne réponse _{name}_ ! ...trop tard, tu es mort dans ce donjon.`,
    `🌑 Le fantôme de _{name}_ connaissait la réponse. Dommage.`,
    `😤 _{name}_ crie la bonne réponse depuis les tribunes. Inutile.`,
    `🖤 _{name}_ aurait survécu... dans une autre vie.`,
];

const NO_ANSWER_PHRASES = [
    `⏱️ *TEMPS ÉCOULÉ.* Personne n'a répondu — le Donjon vous avale tous.`,
    `💀 30 secondes. Silence total. Le Système est déçu de vous.`,
    `🕳️ Aucun chasseur n'a osé répondre. Le Monarque ricane.`,
    `🌑 Le silence était votre seule réponse. *Lamentable.*`,
];

const TRANSITIONS = [
    `🖤 _Le Système forge la prochaine épreuve dans les ténèbres..._`,
    `💀 _Les soldats ombres murmurent la prochaine question..._`,
    `⚔️ _Le Monarque des Ombres avance vers le prochain jugement..._`,
    `🌑 _Le Portail s'ouvre sur une nouvelle épreuve..._`,
    `👁️ _Le regard de Jin-Woo perce l'obscurité vers la suite..._`,
    `🔮 _Le Système calcule... prochaine question en cours..._`,
];

const RANK_TITLES = [
    { min: 10, title: '🖤 *MONARQUE DES OMBRES* — Intouchable' },
    { min: 8,  title: '💀 *CHASSEUR RANG S* — Élite Nationale' },
    { min: 6,  title: '⚔️ *CHASSEUR RANG A* — Combattant Confirmé' },
    { min: 4,  title: '🔮 *CHASSEUR RANG B* — En Progression' },
    { min: 2,  title: '🗡️ *CHASSEUR RANG C/D* — Encore du Chemin' },
    { min: 0,  title: '💀 *RANG E* — Le Plus Faible' },
];

// ─────────────────────────────────────────────────────────────────────────────
//  UTILS
// ─────────────────────────────────────────────────────────────────────────────
function bareJid(jid = '') { return (jid || '').split('@')[0].split(':')[0]; }
function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function sleep(ms) { return new Promise(res => setTimeout(res, ms)); }

function getRank(wins) {
    for (const r of RANK_TITLES) { if (wins >= r.min) return r.title; }
    return RANK_TITLES[RANK_TITLES.length - 1].title;
}

function ensureStats(chatId, sender, name) {
    if (!playerStats.has(chatId)) playerStats.set(chatId, new Map());
    const map = playerStats.get(chatId);
    if (!map.has(sender)) map.set(sender, { name, wins: 0, played: 0, eliminations: 0 });
    else if (name) map.get(sender).name = name;
    return map.get(sender);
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

    // Annuler le timeout d'inscription s'il tourne encore
    clearTimeout(state.joinTimeout);
    state.phase = 'PLAYING';

    const playerList = [...state.players.values()]
        .map((p, i) => `   ${i + 1}. 💀 *${p.name}*`)
        .join('\n');

    await sock.sendMessage(chatId, {
        text:
            `\n╔══════════════════════════════╗\n` +
            `║  ⚔️  T O U R N O I  L A N C É  ⚔️  ║\n` +
            `╚══════════════════════════════╝\n\n` +
            `${SLV_OATH}\n\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n` +
            `👥 *${state.players.size} chasseur(s) engagé(s)* :\n${playerList}\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `🎯 *${TOTAL_ROUNDS} épreuves — ${ANSWER_SECONDS}s par question*\n` +
            `⚠️  *Mauvaise réponse = ÉLIMINATION définitive*\n` +
            `💀  *Si 1 seul joueur reste → il gagne*\n\n` +
            `_Que le Système guide tes réponses !_ 🖤`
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

    // Pioche une question non déjà utilisée
    const available = state.questions
        .map((_, i) => i)
        .filter(i => !state.usedQuestions.has(i));
    const pool = available.length > 0 ? available : state.questions.map((_, i) => i);
    const idx  = pool[Math.floor(Math.random() * pool.length)];
    state.usedQuestions.add(idx);
    state.currentQuestion = state.questions[idx];
    const q = state.currentQuestion;

    const active    = getActivePlayers(state);
    const activeStr = active.map(p => `⚔️ *${p.name}*`).join('  |  ');

    await sock.sendMessage(chatId, {
        text:
            `\n╔══════════════════════════╗\n` +
            `║  💀  É P R E U V E  ${String(state.round).padStart(2, '0')}  /  ${TOTAL_ROUNDS}  💀  ║\n` +
            `╚══════════════════════════╝\n\n` +
            `👥 *Encore en vie* : ${activeStr}\n`
    });
    await sleep(700);

    await sock.sendMessage(chatId, {
        text:
            `⚔️ *SOLO LEVELING QUIZ*\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n` +
            `❓ *${q.question}*\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `🅰️  ${q.options.A}\n` +
            `🅱️  ${q.options.B}\n` +
            `🇨  ${q.options.C}\n` +
            `🇩  ${q.options.D}\n\n` +
            `⏱️ *${ANSWER_SECONDS}s pour répondre*\n` +
            `💀 _Mauvaise réponse = élimination_`
    });

    state.roundTimer = setTimeout(() => triggerTimeOut(sock, chatId), ANSWER_SECONDS * 1000);
}

// ─────────────────────────────────────────────────────────────────────────────

async function triggerTimeOut(sock, chatId) {
    const state = activeGames.get(chatId);
    if (!state || state.endingRound) return;

    state.endingRound   = true;
    state.roundFinished = true;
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

    // ── Cas : 1 seul survivant → victoire ────────────────────────────────
    if (active.length === 1) {
        await sleep(1000);
        await endGame(sock, chatId, active[0]);
        return;
    }

    // ── Cas : 0 survivant → tout le monde éliminé ────────────────────────
    if (active.length === 0) {
        await sleep(1000);
        await endGame(sock, chatId, null);
        return;
    }

    // ── Cas : fin des rounds ──────────────────────────────────────────────
    if (state.round >= TOTAL_ROUNDS) {
        await sleep(1000);
        await endGame(sock, chatId, null);
        return;
    }

    // ── Prochain round ────────────────────────────────────────────────────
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

    // Met à jour les stats du vainqueur
    if (winner) {
        const st = ensureStats(chatId, winner.jid, winner.name);
        st.wins++;
    }

    const podium = allPlayers.map((p, i) => {
        const medal  = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `   ${i + 1}.`;
        const bar    = '▓'.repeat(p.score) + '░'.repeat(TOTAL_ROUNDS - p.score);
        const status = p.eliminated ? '☠️ ÉLIMINÉ' : '✅ SURVIVANT';
        return `${medal} *${p.name}* — ${status}\n     [${bar}] ${p.score}pt\n     ${getRank(p.score)}`;
    }).join('\n\n');

    let finalMsg = '';

    if (!winner) {
        finalMsg =
            `\n╔══════════════════════════════╗\n` +
            `║  💀  T O U S  É L I M I N É S  💀  ║\n` +
            `╚══════════════════════════════╝\n\n` +
            `_Le Système juge : aucun chasseur n'était digne._\n` +
            `_Rang E pour tout le monde._ 😤\n\n` +
            `📊 *Bilan final* :\n━━━━━━━━━━━━━━━━━━━━━━\n${podium}\n━━━━━━━━━━━━━━━━━━━━━━`;

    } else if (forcedWinner) {
        // dernier survivant
        finalMsg =
            `\n╔══════════════════════════════╗\n` +
            `║  🏆  D E R N I E R  S U R V I V A N T  🏆  ║\n` +
            `╚══════════════════════════════╝\n\n` +
            `🖤 *Tous les autres ont été éliminés.*\n\n` +
            `╔═════ஜ۩۞۩ஜ═════╗\n` +
            `💀 *${winner.name}* — VAINQUEUR\n` +
            `⚔️ Score : *${winner.score} pt*\n` +
            `${getRank(winner.score)}\n` +
            `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
            `📊 *Bilan final* :\n━━━━━━━━━━━━━━━━━━━━━━\n${podium}\n━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `_"Je vais résoudre ce problème seul."_\n` +
            `_— Sung Jin-Woo, Monarque des Ombres_ 🖤`;

    } else {
        // Fin des 10 rounds — meilleur score
        finalMsg =
            `\n╔══════════════════════════════╗\n` +
            `║  🏆  F I N  D U  T O U R N O I  🏆  ║\n` +
            `╚══════════════════════════════╝\n\n` +
            `🖤 *Le Système a désigné son Monarque !*\n\n` +
            `╔═════ஜ۩۞۩ஜ═════╗\n` +
            `💀 *${winner.name}* — CHAMPION\n` +
            `⚔️ Score : *${winner.score} / ${TOTAL_ROUNDS} pt*\n` +
            `${getRank(winner.score)}\n` +
            `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
            `📊 *Bilan final* :\n━━━━━━━━━━━━━━━━━━━━━━\n${podium}\n━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `_"Je vais résoudre ce problème seul."_\n` +
            `_— Sung Jin-Woo, Monarque des Ombres_ 🖤`;
    }

    await sock.sendMessage(chatId, { text: finalMsg });
    if (state.gameListener) sock.ev.off('messages.upsert', state.gameListener);
    activeGames.delete(chatId);
}

// ─────────────────────────────────────────────────────────────────────────────
//  COMMANDE  .slv  — Ouvre les inscriptions
// ─────────────────────────────────────────────────────────────────────────────
export const slv = {
    command: 'slv',
    category: 'games',
    description: 'Ouvre les inscriptions Solo Leveling — tape slv pour rejoindre',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;

        if (activeGames.has(chatId)) {
            return sock.sendMessage(chatId, {
                text:
                    `💀 *Un tournoi Solo Leveling est déjà en cours ou en cours d'inscription !*\n\n` +
                    `👉 Tape \`slv\` pour rejoindre.\n` +
                    `👉 Tape \`slt\` pour lancer si ≥2 joueurs.\n` +
                    `👉 Tape \`slvs\` pour annuler.`
            });
        }

        let questions = [];
        try { questions = JSON.parse(fs.readFileSync('./sololeveling_db.json', 'utf-8')); }
        catch (e) {
            return sock.sendMessage(chatId, {
                text: `💀 *Erreur* : sololeveling_db.json introuvable. Le Système est hors ligne.`
            });
        }

        // ── Message d'ouverture ──────────────────────────────────────────
        await sock.sendMessage(chatId, {
            text:
                `\n╔══════════════════════════════╗\n` +
                `║  💀  S O L O  L E V E L I N G  Q U I Z  💀  ║\n` +
                `║    Inscriptions Ouvertes — ${JOIN_SECONDS}s    ║\n` +
                `╚══════════════════════════════╝\n\n` +
                `${SLV_OATH}\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n` +
                `🎯 *${TOTAL_ROUNDS} épreuves — ${ANSWER_SECONDS}s par question*\n` +
                `⚠️  *Mauvaise réponse = ÉLIMINATION*\n` +
                `👥  *Minimum 2 joueurs pour démarrer*\n` +
                `📚  *${questions.length} questions dans la base*\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
                `👉 Tape \`slv\` pour rejoindre le Donjon\n` +
                `👉 Tape \`slt\` pour lancer maintenant si ≥2 joueurs\n` +
                `👉 Tape \`slvs\` pour annuler\n\n` +
                `⏱️ _Inscriptions fermées dans ${JOIN_SECONDS} secondes..._\n` +
                `🖤 _ARISE !_`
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
            const pushName = msg.pushName || `Chasseur#${sender.slice(-4)}`;
            const rawText  = msg.message.conversation
                || msg.message.extendedTextMessage?.text
                || msg.message.imageMessage?.caption || '';
            const text = rawText.trim().toLowerCase();

            // ── COMMANDE : slvs — annuler ─────────────────────────────────
            if (text === 'slvs') {
                clearTimeout(s.roundTimer);
                clearTimeout(s.joinTimeout);
                await sock.sendMessage(chatId, {
                    text:
                        `\n╔══════════════════════════════╗\n` +
                        `║  ⚠️   T O U R N O I  A N N U L É  ⚠️   ║\n` +
                        `╚══════════════════════════════╝\n\n` +
                        `🌑 *Tournoi Solo Leveling interrompu.*\n` +
                        `_Le Système annule la quête..._ 🖤`
                });
                if (s.gameListener) sock.ev.off('messages.upsert', s.gameListener);
                activeGames.delete(chatId);
                return;
            }

            // ── PHASE INSCRIPTION : slv pour rejoindre ────────────────────
            if (s.phase === 'JOINING' && text === 'slv') {
                if (s.players.has(sender)) {
                    await sock.sendMessage(chatId, {
                        text: `💀 *${pushName}*, tu es déjà inscrit dans le Donjon !`
                    }, { quoted: msg });
                    return;
                }
                s.players.set(sender, { name: pushName, jid: sender, score: 0, eliminated: false });
                ensureStats(chatId, sender, pushName);
                const n = s.players.size;

                await sock.sendMessage(chatId, {
                    text:
                        `╔═════ஜ۩۞۩ஜ═════╗\n` +
                        `  💀 CHASSEUR #${n} INSCRIT 💀\n` +
                        `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
                        `⚔️ *${pushName}* entre dans le Système !\n` +
                        `_"Vous avez été sélectionné comme joueur."_\n\n` +
                        `👥 *${n} joueur(s) inscrit(s)* ${n >= 2 ? '— tape `slt` pour lancer !' : '— il faut au moins 2 joueurs.'}`
                }, { quoted: msg });
                return;
            }

            // ── PHASE INSCRIPTION : slt pour lancer manuellement ──────────
            if (s.phase === 'JOINING' && text === 'slt') {
                if (s.players.size < 2) {
                    await sock.sendMessage(chatId, {
                        text:
                            `💀 *Impossible de lancer* — il faut au moins *2 chasseurs*.\n` +
                            `👥 Actuellement : *${s.players.size} joueur(s)*.\n` +
                            `_Tape \`slv\` pour rejoindre._`
                    });
                    return;
                }
                await startTournament(sock, chatId);
                return;
            }

            // ── PHASE JEU : réponses A/B/C/D ─────────────────────────────
            if (s.phase === 'PLAYING') {
                if (!['a', 'b', 'c', 'd'].includes(text)) return;
                if (s.roundFinished || s.endingRound || !s.currentQuestion) return;

                // Ignore si le joueur a déjà répondu ce round
                if (s.roundAnswered.has(sender)) return;
                s.roundAnswered.add(sender);

                const player     = s.players.get(sender);
                const correctLow = s.currentQuestion.answer.toLowerCase();
                const ca         = s.currentQuestion.answer;
                const ct         = s.currentQuestion.options[ca];

                // ── Joueur éliminé — surveille quand même ─────────────────
                if (player && player.eliminated) {
                    if (text === correctLow) {
                        const txt = rand(ELIM_WATCH_PHRASES).replace('{name}', player.name);
                        await sock.sendMessage(chatId, { text: txt });
                    }
                    return;
                }

                // ── Joueur inconnu (n'a pas rejoint en phase inscription) ──
                if (!player) return;

                // ── BONNE RÉPONSE ─────────────────────────────────────────
                if (text === correctLow) {
                    if (s.endingRound) return;
                    s.endingRound   = true;
                    s.roundFinished = true;
                    clearTimeout(s.roundTimer);

                    player.score++;
                    const st = ensureStats(chatId, sender, pushName);
                    st.played++;

                    await sock.sendMessage(chatId, {
                        text:
                            `╔═════ஜ۩۞۩ஜ═════╗\n` +
                            `⚔️ *ÉPREUVE ${s.round} — JUGÉE !*\n` +
                            `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
                            `✅ *${ca}* — ${ct}\n\n` +
                            `💀 *${player.name}* répond en premier !\n` +
                            `📊 Score : *${player.score} / ${TOTAL_ROUNDS} pt*\n\n` +
                            `_${rand(WIN_PHRASES)}_`
                    });

                    await proceedAfterRound(sock, chatId);
                    return;
                }

                // ── MAUVAISE RÉPONSE → ÉLIMINATION ────────────────────────
                player.eliminated = true;
                const st = ensureStats(chatId, sender, pushName);
                st.played++;
                st.eliminations++;

                await sock.sendMessage(chatId, {
                    text:
                        `╔═════ஜ۩۞۩ஜ═════╗\n` +
                        `☠️ *${player.name.toUpperCase()} — ÉLIMINÉ !*\n` +
                        `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
                        `❌ Tu as répondu *${text.toUpperCase()}* — La bonne réponse était *${ca}* : ${ct}\n\n` +
                        `_${rand(ELIM_PHRASES)}_\n\n` +
                        `👁️ _Tu peux encore regarder et répondre — mais le Système ne reviendra pas sur ta mort._ 💀`
                }, { quoted: msg });

                // Vérifie si 1 seul survivant reste → victoire immédiate
                const active = getActivePlayers(s);
                if (active.length === 1 && !s.endingRound) {
                    s.endingRound   = true;
                    s.roundFinished = true;
                    clearTimeout(s.roundTimer);
                    await sleep(800);
                    await sock.sendMessage(chatId, {
                        text:
                            `🌑 *Il ne reste plus qu'un seul chasseur debout !*\n` +
                            `💀 *${active[0].name}* est le dernier survivant du Donjon !`
                    });
                    await sleep(1500);
                    await endGame(sock, chatId, active[0]);
                    return;
                }

                // Tous éliminés
                if (active.length === 0 && !s.endingRound) {
                    s.endingRound   = true;
                    s.roundFinished = true;
                    clearTimeout(s.roundTimer);
                    await sleep(500);
                    await sock.sendMessage(chatId, {
                        text:
                            `🌑 *TOUS LES CHASSEURS SONT ÉLIMINÉS.*\n` +
                            `_Le Donjon vous a tous dévorés._ 💀`
                    });
                    await sleep(1500);
                    await endGame(sock, chatId, null);
                }
            }
        };

        state.gameListener = gameListener;
        sock.ev.on('messages.upsert', gameListener);

        // ── Timeout automatique 60s ──────────────────────────────────────
        state.joinTimeout = setTimeout(async () => {
            const s = activeGames.get(chatId);
            if (!s || s.phase !== 'JOINING') return;

            if (s.players.size < 2) {
                await sock.sendMessage(chatId, {
                    text:
                        `\n╔══════════════════════════════╗\n` +
                        `║  💀  I N S C R I P T I O N S  F E R M É E S  💀  ║\n` +
                        `╚══════════════════════════════╝\n\n` +
                        `*${s.players.size < 1 ? 'Aucun chasseur' : '1 seul chasseur'} inscrit — minimum 2 requis.*\n` +
                        `_Le Donjon reste fermé. Retentez avec \`.slv\`._ 😤`
                });
                sock.ev.off('messages.upsert', s.gameListener);
                activeGames.delete(chatId);
                return;
            }

            // ≥2 joueurs → on lance automatiquement
            await sock.sendMessage(chatId, {
                text: `⏱️ _Inscriptions terminées — ${s.players.size} chasseurs engagés. Lancement automatique !_`
            });
            await startTournament(sock, chatId);
        }, JOIN_SECONDS * 1000);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
//  COMMANDE  .slvs  — Stopper
// ─────────────────────────────────────────────────────────────────────────────
export const slvs = {
    command: 'slvs',
    category: 'games',
    description: 'Arrête le Solo Leveling Quiz en cours',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const state  = activeGames.get(chatId);

        if (!state) {
            return sock.sendMessage(chatId, {
                text: `💀 *Aucun tournoi Solo Leveling en cours.*\nTape \`.slv\` pour démarrer.`
            });
        }

        clearTimeout(state.roundTimer);
        clearTimeout(state.joinTimeout);
        await sock.sendMessage(chatId, {
            text:
                `\n╔══════════════════════════════╗\n` +
                `║  ⚠️   T O U R N O I  A N N U L É  ⚠️   ║\n` +
                `╚══════════════════════════════╝\n\n` +
                `🌑 *Tournoi interrompu par un admin.*\n` +
                `_Le Système annule la quête..._ 🖤\n\n` +
                `_Tape \`.slv\` pour recommencer._`
        });
        if (state.gameListener) sock.ev.off('messages.upsert', state.gameListener);
        activeGames.delete(chatId);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
//  COMMANDE  .slv_stat  — Statistiques
// ─────────────────────────────────────────────────────────────────────────────
export const slv_stat = {
    command: 'slv_stat',
    category: 'games',
    description: 'Affiche les statistiques Solo Leveling du groupe',
    async handler(sock, message, args, context) {
        const chatId   = context.chatId || message.key.remoteJid;
        const rawJid   = message.key.participant || message.key.remoteJid || '';
        const sender   = bareJid(rawJid);
        const pushName = message.pushName || `Chasseur#${sender.slice(-4)}`;
        const statsMap = playerStats.get(chatId);

        const myStats = statsMap?.get(sender);
        const myBlock = myStats
            ? `╔═════ஜ۩۞۩ஜ═════╗\n` +
              `⚔️ *MES STATS — ${pushName.toUpperCase()}*\n` +
              `╚═════ஜ۩۞۩ஜ═════╝\n\n` +
              `🏆 Victoires      : *${myStats.wins}*\n` +
              `📊 Parties jouées : *${myStats.played}*\n` +
              `☠️ Éliminations   : *${myStats.eliminations}*\n` +
              `🛡️ Survies        : *${myStats.played - myStats.eliminations}*\n` +
              `${getRank(myStats.wins)}\n`
            : `_${pushName}, tu n'as pas encore joué ici._\n`;

        if (!statsMap || statsMap.size === 0) {
            return sock.sendMessage(chatId, {
                text:
                    `\n╔══════════════════════════════╗\n` +
                    `║  📊  S T A T I S T I Q U E S  📊  ║\n` +
                    `╚══════════════════════════════╝\n\n` +
                    `${myBlock}\n` +
                    `_Aucune stat enregistrée dans ce groupe._\n` +
                    `_Lance \`.slv\` pour commencer !_ 🖤`
            });
        }

        const sorted = [...statsMap.values()].sort((a, b) =>
            b.wins - a.wins || (b.played - b.eliminations) - (a.played - a.eliminations)
        );

        const leaderboard = sorted.map((p, i) => {
            const medal    = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `   ${i + 1}.`;
            const survRate = p.played > 0
                ? Math.round(((p.played - p.eliminations) / p.played) * 100)
                : 0;
            return (
                `${medal} *${p.name}*\n` +
                `     🏆 ${p.wins} victoire(s)  📊 ${p.played} partie(s)  ☠️ ${p.eliminations} élim.\n` +
                `     Survie : ${survRate}%  —  ${getRank(p.wins)}`
            );
        }).join('\n\n');

        const top     = sorted[0];
        const topLine = top && top.wins > 0
            ? `👑 *Monarque actuel* : *${top.name}* — ${top.wins} victoire(s)\n\n`
            : `_Personne n'a encore remporté de tournoi._\n\n`;

        await sock.sendMessage(chatId, {
            text:
                `\n╔══════════════════════════════╗\n` +
                `║  📊  S T A T I S T I Q U E S  S L V  📊  ║\n` +
                `╚══════════════════════════════╝\n\n` +
                `${myBlock}\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n` +
                `🏴 *CLASSEMENT DU GROUPE*\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
                `${topLine}${leaderboard}\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n` +
                `_Le Système enregistre tout. Aucun échec n'est oublié._ 🖤`
        });
    }
};

export default slv;
