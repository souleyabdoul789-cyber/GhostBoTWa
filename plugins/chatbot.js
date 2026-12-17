import { getBrainConfig } from '../lib/ghost-brain-config.js';

export default {
    command: 'chatbot',
    aliases: ['ghostia'],
    category: 'intelligence artificielle',
    description: 'Afficher l’état de la connexion au cerveau Ghost',
    usage: '.chatbot',
    async handler(sock, message, _args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const brain = getBrainConfig();
        const connected = Boolean(brain.url);
        const mode = brain.local ? 'local (llama.cpp)' : 'distant';
        const text = connected
            ? `🧠 *Ghost — G-SOCIETY*\n\nMode du cerveau : *${mode}*\nAdresse : \`${brain.url}\`\n\nLe bot vérifie la disponibilité du moteur à chaque demande. Cette commande affiche la configuration, pas une preuve que le modèle est chargé.`
            : '🧠 *Ghost — G-SOCIETY*\n\nAucun moteur n’est configuré. Vérifie GHOST_BRAIN_MODE et l’adresse du serveur local.';
        await sock.sendMessage(chatId, { text }, { quoted: message });
    }
};
