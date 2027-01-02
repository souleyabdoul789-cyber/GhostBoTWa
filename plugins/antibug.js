import { antibugState, setAntibug, antibugLog } from '../lib/anti-bug.js';
import { isPremium, PREMIUM_MESSAGE } from '../lib/premium.js';

export default {
    command: 'antibug',
    aliases: ['anti-bug'],
    category: 'premium',
    description: '[Premium] Protection automatique contre les bots qui bloquent ou plantent les discussions',
    usage: '!antibug statut | !antibug off | !antibug on | !antibug log',
    async handler(sock, message, args, context = {}) {
        const chatId = context.chatId || message.key.remoteJid, send = text => sock.sendMessage(chatId, { text }, { quoted: message });
        if (!(await isPremium(sock))) return send(PREMIUM_MESSAGE);
        const number = String(sock.user?.id || '').split(':')[0].split('@')[0];
        const sub = String(args[0] || 'statut').toLowerCase();
        if (sub === 'off') { await setAntibug(number, false); return send('Protection anti-bug désactivée.'); }
        if (sub === 'on') { await setAntibug(number, true); return send('Protection anti-bug activée.'); }
        if (sub === 'log') {
            const l = (await antibugLog(number)).slice(-10);
            return send(l.length ? l.map(e => `${e.t.slice(0, 16).replace('T', ' ')} — ${e.from.split('@')[0]} : ${e.reason}${e.flood ? ' (rafale, bloqué)' : ''}`).join('\n') : 'Aucune tentative détectée.');
        }
        return send(`Anti-bug : ${(await antibugState(number)) ? 'activé' : 'désactivé'} (inclus avec Premium, actif sans rien à faire).\n!antibug log — voir les dernières tentatives\n!antibug off / on`);
    }
};
