export default {
    command: 'ping',
    agentTool: true,
    aliases: ['p', 'pong'],
    category: 'general',
    description: 'Vérifier le temps de réponse de Ghost',
    usage: '.ping',
    isPrefixless: true,
    async handler(sock, message, _args) {
        const start = Date.now();
        const chatId = message.key.remoteJid;
        const sent = await sock.sendMessage(chatId, {
            text: 'Mesure du temps de réponse…'
        });
        const end = Date.now();
        await sock.sendMessage(chatId, {
            text: `🏓 Réponse !\nLatence : ${end - start}ms`,
            edit: sent.key
        });
    }
};
