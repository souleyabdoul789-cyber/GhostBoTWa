import { SERVER_ID } from '../lib/cluster.js';
import { plans, untilOf, isBirthday, SITE } from '../lib/premium.js';

export default {
    command: 'premium',
    aliases: ['prumuin', 'abonnement', 'forfait'],
    category: 'premium',
    description: 'Forfaits Ghost Premium et lien de paiement',
    usage: '!premium | !premium mois | !premium an | !premium statut',
    agentKeywords: 'premium abonnement forfait payer prix tarif prumuin',
    async handler(sock, message, args, context = {}) {
        const chatId = context.chatId || message.key.remoteJid, send = text => sock.sendMessage(chatId, { text }, { quoted: message });
        const sender = String(context.senderId || message.key.participant || message.key.remoteJid);
        const number = String(message.key.fromMe ? sock.user?.id : sender).split(':')[0].split('@')[0];
        const p = plans(), choice = String(args[0] || '').toLowerCase();
        if (choice === 'statut' || choice === 'status') { const u = await untilOf(number); return send(u > Date.now() ? `Premium actif jusqu’au ${new Date(u).toLocaleDateString('fr-FR')}.` : 'Pas de Premium actif. Écris !premium.'); }
        const plan = ['mois', 'mensuel', '1'].includes(choice) ? 'mois' : ['an', 'annee', 'année', 'annuel', '2'].includes(choice) ? 'an' : null;
        if (!plan) return send(`*Ghost Premium*${isBirthday() ? '\n_Tarif anniversaire, aujourd’hui seulement_' : ''}\n\n*Mensuel* : ${p.mois.price} F pour 30 jours\n*Annuel* : ${p.an.price} F pour 365 jours\n\nInclus :\n- le terminal Termux piloté par Ghost (!tmx), sans quota\n- les 50 commandes Premium\n- aucune limite horaire de Ghost (seules celles de l’IA s’appliquent)\n\nRéponds *!premium mois* ou *!premium an*.`);
        const id = sender.endsWith('@lid') && !message.key.fromMe ? '' : number;     // identifiant masqué : la personne saisit son numéro
        return send(`Forfait ${p[plan].label} : ${p[plan].price} F\nTon formulaire est déjà rempli, il reste à choisir le moyen de paiement :\n${SITE}/premium?${id ? `num=${id}&` : ''}forfait=${plan}${process.env.RAILWAY_SERVICE_ID ? '&server=railway' : SERVER_ID ? `&server=${SERVER_ID}` : ''}`);
    }
};
