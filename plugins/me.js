import { handleGhostMessage } from '../lib/ghost-agent.js';

export default {
    command: 'me',
    category: 'admin',
    description: 'Parler à Ghost depuis le numéro où il est connecté',
    usage: '!me <ton message>',
    agentTool: false,
    async handler(sock, message, args, context = {}) {
        const chatId = message.key.remoteJid;
        const text = args.join(' ').trim();
        const send = t => sock.sendMessage(chatId, { text: t }, { quoted: message });
        if (!text) return send('👻 Dis-moi quelque chose : !me <ton message>');
        if (!message.key.fromMe && !context.senderIsOwnerOrSudo) return send('🔒 Réservé au propriétaire.');
        const synthetic = {
            ...message,
            key: { ...message.key, fromMe: false },
            message: { conversation: `Ghost ${text}` },
            pushName: message.pushName || 'Propriétaire'
        };
        await handleGhostMessage(sock, synthetic, {
            chatId,
            senderId: context.senderId || message.key.participant || chatId,
            isGroup: chatId.endsWith('@g.us'),
            senderIsOwnerOrSudo: true,
            observationOnly: false,
            force: true
        });
    }
};
