import axios from 'axios';
export default {
    command: 'define',
    agentTool: true,
    aliases: ['dict', 'urban'],
    category: 'search',
    description: 'Rechercher la définition d’un mot',
    usage: '.define <word>',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const query = args?.join(' ')?.trim();
        if (!query) {
            return await sock.sendMessage(chatId, { text: '*Indique un mot à rechercher.*\nExemple : .define bonjour' }, { quoted: message });
        }
        try {
            const url = `https://api.urbandictionary.com/v0/define?term=${encodeURIComponent(query)}`;
            const { data: json } = await axios.get(url);
            if (!json?.list || json.list.length === 0) {
                return await sock.sendMessage(chatId, { text: '❌ Mot introuvable dans le dictionnaire.' }, { quoted: message });
            }
            const firstEntry = json.list[0];
            const definition = firstEntry.definition || 'Aucune définition disponible';
            const example = firstEntry.example ? `*Exemple :* ${firstEntry.example}` : '';
            const text = `🔍 *Dictionnaire*\n\n*Mot :* ${query}\n*Définition :* ${definition}\n${example}`;
            await sock.sendMessage(chatId, { text }, { quoted: message });
        }
        catch (error) {
            console.error('Urban plugin error:', error);
            await sock.sendMessage(chatId, { text: '❌ Impossible de récupérer la définition.', }, { quoted: message });
        }
    }
};
