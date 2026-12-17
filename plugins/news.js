import axios from 'axios';
export default {
    command: 'news',
    aliases: ['headlines', 'latestnews'],
    category: 'info',
    description: 'Afficher les cinq dernières actualités',
    usage: '.news',
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        try {
            const apiKey = process.env.NEWS_API_KEY;
            if (!apiKey) throw new Error('NEWS_API_KEY manquante dans la configuration.');
            const response = await axios.get(`https://newsapi.org/v2/top-headlines?country=us&apiKey=${apiKey}`);
            if (!response.data || !response.data.articles)
                throw new Error('Réponse invalide du service d’actualités');
            const articles = response.data.articles.slice(0, 5);
            if (articles.length === 0) {
                await sock.sendMessage(chatId, {
                    text: '❌ Aucune actualité disponible pour le moment. Réessaie plus tard.',
                    quoted: message
                });
                return;
            }
            let newsMessage = '📰 *Dernières actualités*:\n\n';
            articles.forEach((article, index) => {
                newsMessage += `${index + 1}. *${article.title}*\n${article.description || 'Aucune description'}\n\n`;
            });
            await sock.sendMessage(chatId, {
                text: newsMessage.trim(),
                quoted: message
            });
        }
        catch (error) {
            console.error('News Command Error:', error);
            await sock.sendMessage(chatId, {
                text: '❌ Impossible de récupérer les actualités pour le moment. Réessaie plus tard.',
                quoted: message
            });
        }
    }
};
