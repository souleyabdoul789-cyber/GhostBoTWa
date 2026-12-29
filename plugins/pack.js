import { startPack, cancelPack, listPacks, sendPack, deletePack, MIN, MAX } from '../lib/sticker-packs.js';

export default {
    command: 'pack',
    aliases: ['packstickers', 'stickerpack'],
    category: 'stickers',
    description: `Créer un pack de stickers avec plusieurs photos et vidéos (${MIN} à ${MAX}), le compléter ou le renvoyer`,
    usage: '!pack | !pack liste | !pack envoyer <numéro> | !pack supprimer <numéro> | !pack annuler',
    agentKeywords: 'pack de stickers autocollants photos vidéos créer lot mes packs renvoyer',
    async handler(sock, message, args, context = {}) {
        const chatId = context.chatId || message.key.remoteJid, sender = context.senderId || message.key.participant || message.key.remoteJid;
        const send = text => sock.sendMessage(chatId, { text }, { quoted: message });
        const action = String(args[0] || '').toLowerCase(), n = parseInt(args[1], 10);
        if (action === 'liste' || action === 'list') {
            const packs = await listPacks(sender);
            return send(packs.length ? `*Tes packs*\n${packs.map((p, i) => `${i + 1}. ${p.name} – ${p.author} (${p.count})`).join('\n')}\n\n!pack envoyer <numéro>` : 'Aucun pack. Crée le premier avec !pack');
        }
        if (action === 'envoyer' || action === 'send') return sendPack(sock, chatId, sender, n || 1);
        if (action === 'supprimer' || action === 'del') { const name = n ? await deletePack(sender, n) : false; return send(name ? `Pack « ${name} » supprimé.` : '!pack supprimer <numéro>'); }
        if (action === 'annuler') return send(cancelPack(sock, chatId, sender) ? 'Pack annulé.' : 'Aucun pack en cours.');
        return startPack(sock, message, chatId, sender);
    }
};
