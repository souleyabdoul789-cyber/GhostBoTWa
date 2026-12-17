import fs from 'fs';

// 𓂇 Le registre sombre où le bot stocke les purges en cours
const activeVoidGames = new Map();

export default {
    command: 'bts', // Commande principale d'initialisation (.bts)
    category: 'games',
    description: 'La Purge du Néant : Édition BTS',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;

        // Le Néant n'accepte pas deux arènes simultanées dans le même espace
        if (activeVoidGames.has(chatId)) {
            return sock.sendMessage(chatId, { text: '𓂇 𝑼𝒏𝒆 𝒑𝒖𝒓𝒈𝒆 𝒆𝒔𝒕 𝒅𝒆́𝒋𝒂̀ 𝒆𝒏 𝒄𝒐𝒖𝒓𝒔 𝒊𝒄𝒊. 𝑨𝒕𝒕𝒆𝒏𝒅𝒔 𝒍𝒂 𝒇𝒊𝒏.' });
        }

        // Chargement de la base de données de l'abysse
        let questions = [];
        try {
            questions = JSON.parse(fs.readFileSync('./bts_db.json', 'utf-8'));
        } catch (e) {
            return sock.sendMessage(chatId, { text: '𓂇 𝑬𝒓𝒓𝒆𝒖𝒓 𝒔𝒚𝒔𝒕𝒆̀𝒎𝒆 : 𝑳𝒂 𝒃𝒂𝒔𝒆 bts_db.json 𝒆𝒔𝒕 𝒊𝒏𝒕𝒓𝒐𝒖𝒗𝒂𝒃𝒍𝒆. 𝑳𝒆 𝑮𝒉𝒐𝒔𝒕 𝒆𝒙𝒊𝒈𝒆 𝒅𝒆 𝒍\'𝒐𝒓𝒅𝒓𝒆.' });
        }

        // Mélanger les questions pour garantir le chaos
        questions = questions.sort(() => Math.random() - 0.5);

        // État de l'arène
        const state = {
            phase: 'LOBBY', // Phases : LOBBY ou PLAYING
            players: new Map(), // Stocke les âmes : sender -> score
            questions: questions,
            currentQIndex: 0,
            currentQuestion: null,
            timer: null
        };

        activeVoidGames.set(chatId, state);

        await sock.sendMessage(chatId, {
            text: `𓂇 ⚖️ **𝑳'𝑨𝑹𝑬̀𝑵𝑬 𝑫𝑼 𝑵𝑬́𝑨𝑵𝑻 : 𝑩𝑻𝑺** ⚖️ 𓂇\n\n$𝑳𝒆$ $𝑮𝒉𝒐𝒔𝒕$ $𝒂$ $𝒐𝒖𝒗𝒆𝒓𝒕$ $𝒍𝒆𝒔$ $𝒑𝒐𝒓𝒕𝒆𝒔.$\n\n> 🩸 Envoyez *bts* pour lier votre âme au jeu.\n> 💀 Envoyez *bt* pour lancer le jugement.\n> 🏳️ Envoyez *btr* pour annuler (Lâches uniquement).`
        });

        // 𓂇 L'Œil du Ghost : Il écoute absolument tout ce qui se dit
        const gameListener = async (msgUpdate) => {
            const msg = msgUpdate.messages[0];
            if (!msg.message || msg.key.remoteJid !== chatId) return;

            const text = (msg.message.conversation || msg.message.extendedTextMessage?.text || '').trim().toLowerCase();
            if (!text) return;

            const pSender = msg.key.participant || msg.key.remoteJid;
            const pName = msg.pushName || 'Âme errante';

            // 1. ARRÊT TOTAL (Commande btr)
            if (text === 'btr') {
                sock.ev.off('messages.upsert', gameListener);
                activeVoidGames.delete(chatId);
                clearTimeout(state.timer);
                return sock.sendMessage(chatId, { text: '𓂇 𝑳𝒂 𝒑𝒖𝒓𝒈𝒆 𝒆𝒔𝒕 𝒂𝒏𝒏𝒖𝒍𝒆́𝒆. 𝑳𝒆 𝑵𝒆́𝒂𝒏𝒕 𝒓𝒆𝒑𝒓𝒆𝒏𝒅 𝒔𝒆𝒔 𝒅𝒓𝒐𝒊𝒕𝒔.' });
            }

            // 2. REJOINDRE L'ARÈNE (Commande bts)
            if (text === 'bts' && state.phase === 'LOBBY') {
                if (!state.players.has(pSender)) {
                    state.players.set(pSender, { name: pName, score: 0 });
                    return sock.sendMessage(chatId, { text: `𓂇 ${pName} 𝒂 𝒆́𝒕𝒆́ 𝒂𝒃𝒔𝒐𝒓𝒃𝒆́(𝒆) 𝒑𝒂𝒓 𝒍𝒆 𝒗𝒊𝒅𝒆. 𝑷𝒓𝒆́𝒕(𝒆) 𝒑𝒐𝒖𝒓 𝒍𝒆 𝒋𝒖𝒈𝒆𝒎𝒆𝒏𝒕.` });
                }
            }

            // 3. LANCER LE MASSACRE (Commande bt)
            if (text === 'bt' && state.phase === 'LOBBY') {
                if (state.players.size === 0) {
                    return sock.sendMessage(chatId, { text: '𓂇 𝑨𝒖𝒄𝒖𝒏𝒆 𝒂̂𝒎𝒆 𝒏\'𝒂 𝒓𝒆𝒋𝒐𝒊𝒏𝒕 𝒍\'𝒂𝒓𝒆̀𝒏𝒆. 𝑬𝒏𝒗𝒐𝒚𝒆𝒛 *bts* 𝒅\'𝒂𝒃𝒐𝒓𝒅.' });
                }
                state.phase = 'PLAYING';
                await sock.sendMessage(chatId, { text: '𓂇 **𝑳𝒆 𝒋𝒖𝒈𝒆𝒎𝒆𝒏𝒕 𝒄𝒐𝒎𝒎𝒆𝒏𝒄𝒆. 𝑷𝒓𝒆́𝒑𝒂𝒓𝒆𝒛-𝒗𝒐𝒖𝒔...**' });
                return nextQuestion();
            }

            // 4. SYSTÈME DE RÉPONSE
            if (state.phase === 'PLAYING' && ['a', 'b', 'c', 'd'].includes(text)) {
                if (!state.players.has(pSender)) return; // Seules les âmes liées peuvent interagir

                if (text.toUpperCase() === state.currentQuestion.answer) {
                    clearTimeout(state.timer);
                    const p = state.players.get(pSender);
                    p.score += 1;
                    
                    await sock.sendMessage(chatId, { 
                        text: `𓂇 𝑹𝒆́𝒑𝒐𝒏𝒔𝒆 𝒆𝒙𝒂𝒄𝒕𝒆 𝒅𝒆 ${pName}. 𝑳\'𝒐𝒃𝒔𝒄𝒖𝒓𝒊𝒕𝒆́ 𝒕𝒆 𝒔𝒐𝒖𝒓𝒊𝒕.\n\n✔️ 𝑳𝒂 𝒓𝒆́𝒑𝒐𝒏𝒔𝒆 𝒆́𝒕𝒂𝒊𝒕 : ${state.currentQuestion.answer} - ${state.currentQuestion.options[state.currentQuestion.answer]}` 
                    });
                    return setTimeout(nextQuestion, 2000); // Petite pause de 2 sec avant la suite
                }
            }
        };

        // 𓂇 Fonction d'itération des questions
        const nextQuestion = async () => {
            // Fin de la partie après 10 questions pour cette session (modifiable)
            if (state.currentQIndex >= 10 || state.currentQIndex >= state.questions.length) {
                return endGame();
            }

            const q = state.questions[state.currentQIndex];
            state.currentQuestion = q;
            state.currentQIndex++;

            const questionText = `𓂇 **𝑸𝑼𝑬𝑺𝑻𝑰𝑶𝑵 ${state.currentQIndex}/10** 𓂇\n\n${q.question}\n\nA) ${q.options.A}\nB) ${q.options.B}\nC) ${q.options.C}\nD) ${q.options.D}\n\n*Envoyez simplement A, B, C ou D.*`;

            await sock.sendMessage(chatId, { text: questionText });

            // Minuteur impitoyable : 20 secondes pour répondre
            state.timer = setTimeout(async () => {
                await sock.sendMessage(chatId, { 
                    text: `𓂇 𝑳𝒆 𝒕𝒆𝒎𝒑𝒔 𝒆𝒔𝒕 𝒆́𝒄𝒐𝒖𝒍𝒆́. 𝑳𝒆 𝒗𝒊𝒅𝒆 𝒂 𝒆𝒏𝒈𝒍𝒐𝒖𝒕𝒊 𝒗𝒐𝒔 𝒆𝒔𝒑𝒓𝒊𝒕𝒔.\n\n❌ 𝑳𝒂 𝒃𝒐𝒏𝒏𝒆 𝒓𝒆́𝒑𝒐𝒏𝒔𝒆 𝒆́𝒕𝒂𝒊𝒕 : ${q.answer}` 
                });
                setTimeout(nextQuestion, 2000);
            }, 20000);
        };

        // 𓂇 Fonction de clôture et d'affichage des scores
        const endGame = async () => {
            sock.ev.off('messages.upsert', gameListener); // Le Ghost ferme les yeux
            activeVoidGames.delete(chatId);

            let leaderboard = Array.from(state.players.values()).sort((a, b) => b.score - a.score);
            let resultText = `𓂇 ⚖️ **𝑭𝑰𝑵 𝑫𝑬 𝑳𝑨 𝑷𝑼𝑹𝑮𝑬** ⚖️ 𓂇\n\n$𝑳𝒆𝒔$ $𝒔𝒄𝒐𝒓𝒆𝒔$ $𝒅𝒖$ $𝑵𝒆́𝒂𝒏𝒕$ :\n\n`;

            leaderboard.forEach((p, index) => {
                let medal = index === 0 ? '👑' : '💀';
                resultText += `${medal} ${p.name} : ${p.score} pt(s)\n`;
            });

            if (leaderboard.length > 0 && leaderboard[0].score > 0) {
                resultText += `\n𓂇 ${leaderboard[0].name} $𝒔𝒖𝒓𝒗𝒊𝒕$ $𝒂̀$ $𝒄𝒆𝒕𝒕𝒆$ $𝒆́𝒑𝒓𝒆𝒖𝒗𝒆.$`;
            } else {
                resultText += `\n𓂇 𝑨𝒖𝒄𝒖𝒏𝒆 𝒂̂𝒎𝒆 𝒏\'𝒂 𝒔𝒖 𝒃𝒓𝒊𝒍𝒍𝒆𝒓. 𝑻𝒐𝒖𝒕 𝒆𝒔𝒕 𝒓𝒆𝒕𝒐𝒖𝒓𝒏𝒆́ 𝒂𝒖 𝒗𝒊𝒅𝒆.`;
            }

            await sock.sendMessage(chatId, { text: resultText });
        };

        // Activation de l'écoute
        sock.ev.on('messages.upsert', gameListener);
    }
};

