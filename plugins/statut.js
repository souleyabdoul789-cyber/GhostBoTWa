import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { isPremium, PREMIUM_MESSAGE } from '../lib/premium.js';
import { rawTasksFor, cancelTask } from '../lib/ghost-tasks.js';
import { handleGhostMessage } from '../lib/ghost-agent.js';

const fmt = (t, tz) => new Intl.DateTimeFormat('fr-FR', { timeZone: tz, dateStyle: 'short', timeStyle: 'short' }).format(new Date(t));

export default {
    command: 'statut',
    aliases: ['status', 'story'],
    category: 'premium',
    description: '[Premium] Publier ou programmer un statut WhatsApp',
    usage: '!statut <texte> | réponds à une image/vidéo avec !statut | !statut programme demain 8h <texte> | !statut liste | !statut annuler <id>',
    agentTool: false,
    async handler(sock, message, args, context = {}) {
        const chatId = context.chatId || message.key.remoteJid, send = text => sock.sendMessage(chatId, { text }, { quoted: message });
        if (!(await isPremium(sock))) return send(PREMIUM_MESSAGE);
        const sub = String(args[0] || '').toLowerCase();
        const who = context.senderId || message.key.participant || message.key.remoteJid, tenant = sock.tenantId || '';

        if (sub === 'liste') {
            const l = (await rawTasksFor(who, tenant)).filter(t => t.kind === 'status');
            return send(l.length ? l.map(t => `#${t.id} — ${fmt(t.runAt, t.tz)} — ${t.text || '[média]'}`).join('\n') : 'Aucun statut programmé.');
        }
        if (sub === 'annuler' || sub === 'cancel') return send(await cancelTask(who, tenant, String(args[1] || '')) ? 'Statut annulé.' : 'Identifiant introuvable.');

        const quoted = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        const media = quoted?.imageMessage ? 'image' : quoted?.videoMessage ? 'video' : null;
        const text = args.join(' ').trim();

        if (media) {
            try {
                const buffer = await downloadMediaMessage({ key: message.key, message: quoted }, 'buffer', {});
                await sock.sendMessage('status@broadcast', { [media]: buffer, caption: text || undefined }, { backgroundColor: '#0a6b58' });
                return send('Statut publié.');
            } catch { return send('Ce média n’a pas pu être publié en statut.'); }
        }
        if (!text) return send(this.usage);
        // Seul un premier mot explicite déclenche la programmation ; tout le reste est publié tel quel, sans ambiguïté.
        if (['programme', 'programmer'].includes(sub)) {
            const rest = args.slice(1).join(' ').trim();
            if (!rest) return send('Précise quand et quoi : !statut programme demain 8h <texte>');
            const synthetic = { ...message, ghostOwner: true, key: { ...message.key, fromMe: false }, message: { conversation: `Ghost programme un statut WhatsApp, kind=status : ${rest}` }, pushName: message.pushName || 'Premium' };
            return handleGhostMessage(sock, synthetic, { chatId, senderId: who, isGroup: false, senderIsOwnerOrSudo: true, observationOnly: false, force: true });
        }
        await sock.sendMessage('status@broadcast', { text }, { backgroundColor: '#0a6b58' });
        return send('Statut publié.');
    }
};
