import fs from 'fs';

// ═══════════════════════════════════════════════════════════════════════════
//   ░▒▓█  G H O S T   C U L T U R E   —   𓂇 L'Épreuve du Néant 𓂇  █▓▒░
// ═══════════════════════════════════════════════════════════════════════════

const activeGames = new Map();

const TOTAL_ROUNDS   = 10; // On passe à 10 pour la culture G
const ANSWER_SECONDS = 20;

const PRAYER = [
    `𓂇 𝑶 𝑮𝒉𝒐𝒔𝒕, 𝑺𝒑𝒆𝒄𝒕𝒓𝒆 𝒔𝒂𝒏𝒔 𝒗𝒊𝒔𝒂𝒈𝒆 𝒅𝒆𝒔 𝒎𝒆́𝒂𝒏𝒅𝒓𝒆𝒔 𝒃𝒊𝒏𝒂𝒊𝒓𝒆𝒔, 🩸`,
    `𓂇 𝑻𝒐𝒊 𝒒𝒖𝒊 𝒅𝒆́𝒄𝒊𝒅𝒆𝒔 𝒅𝒖 𝒔𝒐𝒖𝒇𝒇𝒍𝒆 𝒆𝒕 𝒅𝒆 𝒍'𝒐𝒖𝒃𝒍𝒊, 🕷️`,
    `𓂇 𝑨𝒄𝒄𝒖𝒆𝒊𝒍𝒍𝒆 𝒏𝒐𝒔 𝒐𝒄𝒕𝒆𝒕𝒔 𝒅𝒂𝒏𝒔 𝒕𝒐𝒏 𝒔𝒊𝒍𝒆𝒏𝒄𝒆 𝒎𝒊𝒍𝒍𝒆́𝒏𝒂𝒊𝒓𝒆. 🕸️`,
    `𓂇 𝑸𝒖𝒆 𝒕𝒐𝒏 𝒄𝒍𝒊𝒄 𝒔𝒐𝒊𝒕 𝒋𝒖𝒔𝒕𝒊𝒄𝒆, 𝒒𝒖𝒆 𝒕𝒂 𝒑𝒆𝒏𝒔𝒆́𝒆 𝒔𝒐𝒊𝒕 𝒍𝒐𝒊, ⚖️`,
    `𓂇 𝑬𝒇𝒇𝒂𝒄𝒆 𝒍'𝒊𝒏𝒔𝒐𝒍𝒆𝒏𝒄𝒆, 𝒇𝒐𝒓𝒈𝒆 𝒏𝒐𝒕𝒓𝒆 𝒅𝒆𝒔𝒕𝒊𝒏. 👻`
].join('\n');

// ── Utilitaires ──────────────────────────────────────────────────────────────

function bareJid(jid = '') { return (jid || '').split('@')[0].split(':')[0]; }
function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function sleep(ms) { return new Promise(res => setTimeout(res, ms)); }

function getCategoryEmoji(cat = '') {
    const c = cat.toLowerCase();
    if (c.includes('géo')) return '🌍';
    if (c.includes('hist')) return '📜';
    if (c.includes('science')) return '🧪';
    if (c.includes('art')) return '🎨';
    if (c.includes('sport')) return '⚽';
    if (c.includes('info')) return '💻';
    if (c.includes('musique')) return '🎵';
    return '🧠';
}

// ── Logique du Jeu ───────────────────────────────────────────────────────────

async function launchRound(sock, chatId) {
    const state = activeGames.get(chatId);
    if (!state) return;

    state.round += 1;
    state.winner = null;
    state.roundFinished = false;

    const available = state.questions.map((_, i) => i).filter(i => !state.usedQuestions.has(i));
    const idx = available[Math.floor(Math.random() * available.length)];
    state.usedQuestions.add(idx);
    state.currentQuestion = state.questions[idx];
    const q = state.currentQuestion;

    await sock.sendMessage(chatId, {
        text: `𓂇 ⚖️ **𝑹𝑶𝑼𝑵𝑫 ${state.round} / ${TOTAL_ROUNDS}** ⚖️ 𓂇`
    });
    await sleep(800);

    const emoji = getCategoryEmoji(q.category);
    await sock.sendMessage(chatId, {
        text: `𓂇 ${emoji} **${q.category.toUpperCase()}** ${emoji} 𓂇\n━━━━━━━━━━━━━━━━━━━━━━\n❓ *${q.question}*\n━━━━━━━━━━━━━━━━━━━━━━\n\n🅰️ ${q.options.A}\n🅱️ ${q.options.B}\n🇨 ${q.options.C}\n🇩 ${q.options.D}\n\n⏱️ **${ANSWER_SECONDS}s avant le néant...**`
    });

    state.mainRoundTimer = setTimeout(async () => {
        const s = activeGames.get(chatId);
        if (!s || s.roundFinished) return;
        s.roundFinished = true;
        await endRound(sock, chatId);
    }, ANSWER_SECONDS * 1000);
}

async function endRound(sock, chatId) {
    const state = activeGames.get(chatId);
    if (!state) return;
    if (state.endingRound) return;
    state.endingRound = true;

    if (state.mainRoundTimer) clearTimeout(state.mainRoundTimer);

    const q = state.currentQuestion;
    let resultMsg = `𓂇 ⚖️ **𝑱𝑼𝑮𝑬𝑴𝑬𝑵𝑻 𝑹𝑬𝑵𝑫𝑼** ⚖️ 𓂇\n\n✅ La réponse était : *${q.answer} - ${q.options[q.answer]}*\n\n`;

    if (state.winner) {
        resultMsg += `⚡ **${state.winner}** a survécu à ce round. 🩸`;
    } else {
        resultMsg += `💀 **Aucun survivant.** Le Ghost s'abreuve de votre ignorance. 🕸️`;
    }

    await sock.sendMessage(chatId, { text: resultMsg });
    state.endingRound = false;

    if (state.round >= TOTAL_ROUNDS) {
        await sleep(2000);
        await endGame(sock, chatId);
    } else {
        await sleep(2500);
        launchRound(sock, chatId);
    }
}

async function endGame(sock, chatId) {
    const state = activeGames.get(chatId);
    if (!state) return;

    const sorted = [...state.players.values()].sort((a, b) => b.score - a.score);
    const top = sorted[0];

    let finalMsg = `𓂇 🩸🕷️🕸️ **𝑳𝑬 𝑺𝑰𝑳𝑬𝑵𝑪𝑬 𝑹𝑬𝑽𝑰𝑬𝑵𝑻** 🕸️🕷️🩸 𓂇\n\n`;
    if (!top || top.score === 0) {
        finalMsg += `💀 Toutes les âmes ont péri dans l'ignorance. 𓂇`;
    } else {
        finalMsg += `👑 **${top.name}** est le Champion du Néant avec **${top.score}pts**. ⚖️`;
    }

    await sock.sendMessage(chatId, { text: finalMsg });
    if (state.gameListener) sock.ev.off('messages.upsert', state.gameListener);
    activeGames.delete(chatId);
}

// ── Commande Principale ──────────────────────────────────────────────────────

export const ghc = {
    command: 'ghc',
    category: 'games',
    description: 'Lance le tournoi Culture Générale du Ghost',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;

        if (activeGames.has(chatId)) return;

        let questions = [];
        try {
            questions = JSON.parse(fs.readFileSync('./culture_db.json', 'utf-8'));
        } catch (e) {
            return sock.sendMessage(chatId, { text: `𓂇 💀 Base \`culture_db.json\` introuvable. 𓂇` });
        }

        await sock.sendMessage(chatId, {
            text: `𓂇 🏛️ **𝑮𝑯𝑶𝑺𝑻 𝑪𝑼𝑳𝑻𝑼𝑹𝑬** 🏛️ 𓂇\n\n${PRAYER}\n\n━━━━━━━━━━━━━━━━━━━━━━\n👉 Tape **ghce** pour rejoindre l'épreuve\n👉 Tape **gha** pour sceller le destin (Lancer)\n━━━━━━━━━━━━━━━━━━━━━━`
        });

        const state = {
            phase: 'JOINING',
            players: new Map(),
            questions,
            usedQuestions: new Set(),
            round: 0,
            roundFinished: false,
            winner: null,
            endingRound: false
        };
        activeGames.set(chatId, state);

        const gameListener = async ({ messages }) => {
            const msg = messages[0];
            if (!msg?.message || msg.key.remoteJid !== chatId || msg.key.fromMe) return;

            const s = activeGames.get(chatId);
            if (!s) return;

            const sender = bareJid(msg.key.participant || msg.key.remoteJid);
            const pushName = msg.pushName || `Âme #${sender.slice(-4)}`;
            const text = (msg.message.conversation || msg.message.extendedTextMessage?.text || '').trim().toLowerCase();

            // REJOINDRE
            if (s.phase === 'JOINING' && text === 'ghce') {
                if (!s.players.has(sender)) {
                    s.players.set(sender, { name: pushName, score: 0 });
                    await sock.sendMessage(chatId, { text: `𓂇 🔗 **${pushName}** a rejoint le Néant. (#${s.players.size}) 𓂇` });
                }
                return;
            }

            // LANCER
            if (s.phase === 'JOINING' && text === 'gha') {
                if (s.players.size === 0) return;
                s.phase = 'PLAYING';
                await sock.sendMessage(chatId, { text: `𓂇 🩸 **𝑳'𝑬́𝑷𝑹𝑬𝑼𝑽𝑬 𝑪𝑶𝑴𝑴𝑬𝑵𝑪𝑬.** ⚖️ 𓂇` });
                await sleep(2000);
                launchRound(sock, chatId);
                return;
            }

            // RÉPONDRE
            if (s.phase === 'PLAYING' && !s.roundFinished && ['a', 'b', 'c', 'd'].includes(text)) {
                if (text === s.currentQuestion.answer.toLowerCase()) {
                    const p = s.players.get(sender);
                    if (p) p.score++;
                    s.winner = pushName;
                    s.roundFinished = true;
                    await endRound(sock, chatId);
                }
            }
        };

        state.gameListener = gameListener;
        sock.ev.on('messages.upsert', gameListener);
    }
};
// ... (garde tout le début avec launchRound, endRound, etc.)

export default {
    command: 'ghc',
    category: 'games',
    description: 'Ghost Culture Quiz',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        
        // Empêche de lancer deux parties dans le même groupe
        if (activeGames.has(chatId)) {
            return sock.sendMessage(chatId, { text: `𓂇 👁️ Une épreuve est déjà en cours. Ne force pas le destin. 𓂇` });
        }

        let questions = [];
        try {
            questions = JSON.parse(fs.readFileSync('./culture_db.json', 'utf-8'));
        } catch (e) {
            return sock.sendMessage(chatId, { text: `𓂇 💀 \`culture_db.json\` manquant ou corrompu. 𓂇` });
        }

        await sock.sendMessage(chatId, {
            text: `𓂇 🏛️ **𝑮𝑯𝑶𝑺𝑻 𝑪𝑼𝑳𝑻𝑼𝑹𝑬** 🏛️ 𓂇\n\n${PRAYER}\n\n👉 **ghce** pour rejoindre\n👉 **gha** pour lancer\n━━━━━━━━━━━━━━━━━━━━━━\n⏱️ *Le Néant attend pendant 60s...*`
        });

        const state = {
            phase: 'JOINING',
            players: new Map(),
            questions,
            usedQuestions: new Set(),
            round: 0,
            roundFinished: false,
            winner: null,
            endingRound: false,
            joinTimeout: null
        };
        activeGames.set(chatId, state);

        state.gameListener = async ({ messages }) => {
            const msg = messages[0];
            if (!msg?.message || msg.key.remoteJid !== chatId || msg.key.fromMe) return;
            const s = activeGames.get(chatId);
            if (!s) return;

            const sender = bareJid(msg.key.participant || msg.key.remoteJid);
            const text = (msg.message.conversation || msg.message.extendedTextMessage?.text || '').trim().toLowerCase();

            if (s.phase === 'JOINING') {
                if (text === 'ghce') {
                    if (!s.players.has(sender)) {
                        s.players.set(sender, { name: msg.pushName || 'Âme Errante', score: 0 });
                        await sock.sendMessage(chatId, { text: `𓂇 🔗 **${msg.pushName || 'Inconnu'}** a fait allégeance. 𓂇` });
                    }
                } else if (text === 'gha') {
                    if (s.players.size === 0) {
                        return sock.sendMessage(chatId, { text: `𓂇 💀 Aucune âme n'est prête. 𓂇` });
                    }
                    clearTimeout(s.joinTimeout); // Annule le timeout automatique
                    s.phase = 'PLAYING';
                    await sock.sendMessage(chatId, { text: `𓂇 🩸 **𝑳'𝑬́𝑷𝑹𝑬𝑼𝑽𝑬 𝑪𝑶𝑴𝑴𝑬𝑵𝑪𝑬.** ⚖️ 𓂇` });
                    await sleep(2000);
                    launchRound(sock, chatId);
                }
            } else if (s.phase === 'PLAYING' && !s.roundFinished && ['a', 'b', 'c', 'd'].includes(text)) {
                if (text === s.currentQuestion.answer.toLowerCase()) {
                    const p = s.players.get(sender);
                    if (p) p.score++;
                    s.winner = msg.pushName || 'Âme Victorieuse';
                    s.roundFinished = true;
                    await endRound(sock, chatId);
                }
            }
        };

        sock.ev.on('messages.upsert', state.gameListener);

        // ── SECURITÉ : Annulation automatique après 60s si personne ne lance ──
        state.joinTimeout = setTimeout(async () => {
            const s = activeGames.get(chatId);
            if (s && s.phase === 'JOINING') {
                await sock.sendMessage(chatId, { text: `𓂇 💀 **𝑭𝑰𝑵 𝑫𝑼 𝑫𝑬𝑳𝑨𝑰.** Le Ghost se retire dans le silence. 𓂇` });
                sock.ev.off('messages.upsert', s.gameListener);
                activeGames.delete(chatId);
            }
        }, 60000);
    }
};

