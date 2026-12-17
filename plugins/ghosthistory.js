import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHistoryLogger } from '../lib/ghost-history.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const history = createHistoryLogger({ file: path.join(__dirname, '..', 'data', 'ghost-agent-history.jsonl') });

export default {
    command: 'ghosthistory',
    aliases: ['ghistory', 'historiqueghost'],
    category: 'intelligence artificielle',
    description: 'Consulter les dernières décisions locales de Ghost',
    usage: '.ghosthistory',
    async handler(sock, message, _args, context) {
        const { chatId, senderId, isGroup } = context;
        if (isGroup) {
            await sock.sendMessage(chatId, { text: 'L’historique Ghost est privé. Consulte-le dans une conversation privée.' }, { quoted: message });
            return;
        }
        const entries = await history.recentFor(senderId, 10);
        if (!entries.length) {
            await sock.sendMessage(chatId, { text: 'Aucune décision enregistrée pour ton compte.' }, { quoted: message });
            return;
        }
        const lines = entries.map(item => {
            const date = new Date(item.at).toLocaleString('fr-FR');
            const tools = Array.isArray(item.tools) && item.tools.length ? ` · outils : ${item.tools.join(', ')}` : '';
            const error = item.error ? ` · erreur : ${item.error}` : '';
            return `• ${date} — ${item.action || item.type || 'événement'}${tools}${error}`;
        });
        await sock.sendMessage(chatId, { text: `Historique récent (sans contenu des messages) :\n${lines.join('\n')}` }, { quoted: message });
    }
};
