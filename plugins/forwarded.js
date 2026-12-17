/*****************************************************************************
 *                                                                           *
 *                     Code amont : Qasim Ali | Adaptations : G-SOCIETY                                *
 *                                                                           *
 *  🌐  GitHub   :                          *
 *  ▶️  YouTube  :                        *
 *  💬  WhatsApp :      *
 *                                                                           *
 *    © 2026 GlobalTechInfo. All rights reserved.                            *
 *                                                                           *
 *    Description: This file is part of the Ghost Project.                 *
 *                 Unauthorized copying or distribution is prohibited.       *
 *                                                                           *
 *****************************************************************************/
export default {
    command: 'forwarded',
    aliases: ['viral', 'fakeforward'],
    category: 'tools',
    description: 'Renvoyer un texte comme message normal, sans étiquette de transfert',
    usage: '.viral <texte> ou répondre à un message',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        try {
            let txt = "";
            const quoted = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
            if (quoted) {
                txt = quoted.conversation ||
                    quoted.extendedTextMessage?.text ||
                    quoted.imageMessage?.caption ||
                    quoted.videoMessage?.caption ||
                    "";
            }
            if (!txt || txt.trim() === "") {
                txt = args?.join(' ') || "";
            }
            if (!txt || txt.trim() === "") {
                return await sock.sendMessage(chatId, {
                    text: 'Ajoute un texte ou réponds à un message.'
                }, { quoted: message });
            }
            await sock.sendMessage(chatId, { text: txt }, { quoted: message });
        }
        catch (err) {
            console.error('Forwarding Spoof Error:', err);
            await sock.sendMessage(chatId, { text: '❌ Impossible d’envoyer ce message.' });
        }
    }
};
/*****************************************************************************
 *                                                                           *
 *                     Code amont : Qasim Ali | Adaptations : G-SOCIETY                                *
 *                                                                           *
 *  🌐  GitHub   :                          *
 *  ▶️  YouTube  :                        *
 *  💬  WhatsApp :      *
 *                                                                           *
 *    © 2026 GlobalTechInfo. All rights reserved.                            *
 *                                                                           *
 *    Description: This file is part of the Ghost Project.                 *
 *                 Unauthorized copying or distribution is prohibited.       *
 *                                                                           *
 *****************************************************************************/
