import { handleGhostMessage } from '../lib/ghost-agent.js';
import { shellEnabled, isLinked, linkSummary, request, recentLog } from '../lib/ghost-shell.js';
import { numberOf, pair, unpair, isAdmin, isSubscriber, quota, refresh, addTester, removeTester, listTesters } from '../lib/ghost-bridge.js';

const HOW = 'Dans Termux, colle :\npkg update -y && pkg install -y curl && curl -fsSL https://ghostbotwa.up.railway.app/ghost-connect.sh | bash\nPuis envoie ici la ligne !tmx --cn affichée.';
const HELP = `*Terminal Termux*\n!tmx --cn <jeton> : relier ton téléphone (une fois)\n!tmx <demande> : Ghost travaille sur ton Termux\n!tmx --cmd <commande> : une commande exacte\n!tmx status\n!tmx log\n!tmx --disconnect\n\n${HOW}`;

export default {
    command: 'tmx',
    category: 'premium',
    description: 'Terminal Termux : liaison, demandes en langage naturel, commandes exactes',
    usage: '!tmx --cn <jeton> | !tmx <demande> | !tmx --cmd <commande> | !tmx status | !tmx log | !tmx --disconnect',
    agentTool: false,
    async handler(sock, message, args, context = {}) {
        const chatId = message.key.remoteJid;
        const send = text => sock.sendMessage(chatId, { text }, { quoted: message });
        await refresh();
        if (!shellEnabled(sock) || !message.key.fromMe) return send('Le terminal Termux est inclus dans *Ghost Premium*. Écris *!premium* (accès actif environ une minute après le paiement).');
        if (chatId.endsWith('@g.us')) return send('Utilise !tmx dans une discussion privée, pas dans un groupe.');
        const number = numberOf(sock), sub = String(args[0] || '').toLowerCase();
        if (sub === 'beta') {
            if (!isAdmin(number)) return send('Réservé au propriétaire.');
            const action = String(args[1] || '').toLowerCase(), target = String(args[2] || '').replace(/\D/g, '');
            if (action === 'list') { const l = await listTesters(); return send(l.length ? l.map(t => `${t.n} : ${t.used}/${t.max} commandes`).join('\n') : 'Aucun testeur.'); }
            if (target.length < 8 || !['add', 'off'].includes(action)) return send('!tmx beta add <numéro> [quota]\n!tmx beta off <numéro>\n!tmx beta list');
            if (action === 'off') { await removeTester(target); return send(`Testeur ${target} retiré.`); }
            const q = await addTester(target, Math.min(Math.max(parseInt(args[3], 10) || 30, 1), 500));
            return send(`Testeur ${target} ajouté : ${q.left} commande(s) restante(s) sur ${q.max}. Actif dans la minute.`);
        }
        if (!sub || sub === 'aide' || sub === 'help') return send(HELP);
        if (['--cn', 'cn', '--connect'].includes(sub)) {
            return send(await pair(number, args[1]) ? 'Jeton enregistré. Ton téléphone se connecte dans la minute ; vérifie avec !tmx status.' : `Jeton invalide.\n\n${HOW}`);
        }
        if (['--disconnect', '--dc', '-dc'].includes(sub)) return send(await unpair(number) ? 'Terminal déconnecté.' : 'Aucun téléphone relié.');
        if (sub === 'status') return send(isLinked(sock) ? `Terminal : ${linkSummary(sock)}${isSubscriber(number) ? '' : `\nQuota restant : ${(await quota(number)).left} commande(s)`}` : `Téléphone hors ligne. Lance la commande ghost dans Termux.\n\n${HOW}`);
        if (sub === 'log') { if (!isAdmin(number)) return send('Réservé au propriétaire.'); const l = recentLog(10); return send(l.length ? l.map(x => `${x.t.slice(11, 19)} ${x.event} ${(x.command || '').slice(0, 80)}`).join('\n') : 'Aucune commande.'); }
        if (sub === '--cmd' || sub === 'cmd') { const r = await request({ command: args.slice(1).join(' ') }, sock); return send(r.text || r.reason); }
        const synthetic = { ...message, ghostOwner: true, key: { ...message.key, fromMe: false }, message: { conversation: `Ghost [mode terminal] ${args.join(' ')}` }, pushName: message.pushName || 'Propriétaire' };
        await handleGhostMessage(sock, synthetic, { chatId, senderId: context.senderId || chatId, isGroup: false, senderIsOwnerOrSudo: true, observationOnly: false, force: true });
    }
};
