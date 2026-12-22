import { handleGhostMessage } from '../lib/ghost-agent.js';
import { shellEnabled, request, startSession, stopSession, sessionLeft, recentLog, WORKSPACE } from '../lib/ghost-shell.js';

const HELP = `*Terminal Termux*\n!tmx <demande> : Ghost comprend et prépare les commandes\n!tmx --cmd <commande> : lance une commande exacte\n!tmx session <minutes> : travail autonome limité (max 120 min)\n!tmx stop : termine la session\n!tmx status : état et tâches en arrière-plan\n!tmx log : dernières commandes\n\nLes commandes qui modifient quelque chose demandent ta confirmation (oui + code). Les commandes dangereuses sont bloquées.`;

export default {
    command: 'tmx',
    category: 'admin',
    description: 'Terminal Termux : demandes en langage naturel, commandes exactes, session de travail',
    usage: '!tmx <demande> | !tmx --cmd <commande> | !tmx session 30 | !tmx stop | !tmx status | !tmx log',
    agentTool: false,
    async handler(sock, message, args, context = {}) {
        const chatId = message.key.remoteJid;
        const send = text => sock.sendMessage(chatId, { text }, { quoted: message });
        if (!shellEnabled(sock)) return send('Le terminal n\'est disponible que dans la version locale lancée sur Termux.');
        if (!(message.key.fromMe || context.senderIsOwnerOrSudo)) return send('Réservé au propriétaire.');
        const sub = String(args[0] || '').toLowerCase();
        if (!sub || sub === 'aide' || sub === 'help') return send(HELP);
        if (sub === 'session') { const m = parseInt(args[1], 10); if (!m || m < 1) return send('Précise la durée : !tmx session 30'); const until = startSession(m); return send(`Session de travail ouverte pour ${Math.min(120, m)} minutes. Les commandes qui modifient quelque chose partent sans confirmation, les commandes dangereuses restent bloquées. Fin : !tmx stop`); }
        if (sub === 'stop') { stopSession(); return send('Session terminée. Les confirmations sont de nouveau demandées.'); }
        if (sub === 'log') { const l = recentLog(10); return send(l.length ? `*Dernières commandes*\n${l.map(x => `${x.t.slice(11, 19)} ${x.event}${x.command ? ` : ${x.command.slice(0, 80)}` : ''}${x.reason ? ` (${x.reason})` : ''}`).join('\n')}` : 'Aucune commande pour le moment.'); }
        if (sub === 'status') { const l = await request({ chatId, action: 'list' }); return send(`Dossier de travail : ${WORKSPACE}\nSession : ${sessionLeft() ? `${sessionLeft()} min restantes` : 'fermée'}\nTâches en arrière-plan :\n${l.text}`); }
        if (sub === '--cmd' || sub === 'cmd') {
            const r = await request({ chatId, command: args.slice(1).join(' ') });
            return send(r.status === 'blocked' ? `Commande bloquée : ${r.reason}.` : r.status === 'failed' ? r.reason : r.text);
        }
        const synthetic = { ...message, key: { ...message.key, fromMe: false }, message: { conversation: `Ghost [mode terminal] ${args.join(' ')}` }, pushName: message.pushName || 'Propriétaire' };
        await handleGhostMessage(sock, synthetic, { chatId, senderId: context.senderId || message.key.participant || chatId, isGroup: chatId.endsWith('@g.us'), senderIsOwnerOrSudo: true, observationOnly: false, force: true });
    }
};
