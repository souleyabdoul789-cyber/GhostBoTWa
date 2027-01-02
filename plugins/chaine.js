import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { isPremium, PREMIUM_MESSAGE } from '../lib/premium.js';
import { rawTasksFor, cancelTask } from '../lib/ghost-tasks.js';
import { handleGhostMessage } from '../lib/ghost-agent.js';

const fmt = (t, tz) => new Intl.DateTimeFormat('fr-FR', { timeZone: tz, dateStyle: 'short', timeStyle: 'short' }).format(new Date(t));

async function resolveChannel(sock, raw) {
    const s = String(raw || '').trim();
    if (s.endsWith('@newsletter')) return s;
    const m = s.match(/whatsapp\.com\/channel\/([A-Za-z0-9]+)/);
    if (!m) return null;
    try { return (await sock.newsletterMetadata('invite', m[1]))?.id || null; } catch { return null; }
}

export default {
    command: 'chaine',
    aliases: ['channel', 'chaîne'],
    category: 'premium',
    description: '[Premium] Publier ou programmer un message dans une chaîne WhatsApp dont le compte est administrateur',
    usage: '!chaine <lien ou id @newsletter> <texte> | réponds à une image/vidéo avec !chaine <lien> | !chaine <lien> programme demain 8h <texte> | !chaine liste | !chaine annuler <id>',
    agentTool: false,
    async handler(sock, message, args, context = {}) {
        const chatId = context.chatId || message.key.remoteJid, send = text => sock.sendMessage(chatId, { text }, { quoted: message });
        if (!(await isPremium(sock))) return send(PREMIUM_MESSAGE);
        const sub = String(args[0] || '').toLowerCase();
        const who = context.senderId || message.key.participant || message.key.remoteJid, tenant = sock.tenantId || '';

        if (sub === 'liste') {
            const l = (await rawTasksFor(who, tenant)).filter(t => t.kind === 'channel');
            return send(l.length ? l.map(t => `#${t.id} — ${fmt(t.runAt, t.tz)} — ${t.target.split('@')[0]} — ${t.text || '[média]'}`).join('\n') : 'Aucun message programmé dans une chaîne.');
        }
        if (sub === 'annuler' || sub === 'cancel') return send(await cancelTask(who, tenant, String(args[1] || '')) ? 'Message annulé.' : 'Identifiant introuvable.');

        if (!args[0]) return send(this.usage);
        const target = await resolveChannel(sock, args[0]);
        if (!target) return send('Donne le lien de la chaîne (whatsapp.com/channel/...) ou son identifiant se terminant par @newsletter.');
        const rest = args.slice(1).join(' ').trim();

        const quoted = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        const media = quoted?.imageMessage ? 'image' : quoted?.videoMessage ? 'video' : null;
        if (media) {
            try {
                const buffer = await downloadMediaMessage({ key: message.key, message: quoted }, 'buffer', {});
                await sock.sendMessage(target, { [media]: buffer, caption: rest || undefined });
                return send('Publié dans la chaîne.');
            } catch (e) { return send(/forbidden|401|403/i.test(e.message) ? 'Ce compte n’est pas administrateur de cette chaîne.' : 'Ce média n’a pas pu être publié.'); }
        }
        if (!rest) return send(this.usage);
        // Seul un premier mot explicite après le lien déclenche la programmation ; sinon publication immédiate, sans ambiguïté.
        const [first, ...tail] = rest.split(' ');
        if (['programme', 'programmer'].includes(first.toLowerCase())) {
            const when = tail.join(' ').trim();
            if (!when) return send('Précise quand et quoi : !chaine <lien> programme demain 8h <texte>');
            const synthetic = { ...message, ghostOwner: true, key: { ...message.key, fromMe: false }, message: { conversation: `Ghost programme un message dans la chaîne ${target}, kind=channel, target=${target} : ${when}` }, pushName: message.pushName || 'Premium' };
            return handleGhostMessage(sock, synthetic, { chatId, senderId: who, isGroup: false, senderIsOwnerOrSudo: true, observationOnly: false, force: true });
        }
        try { await sock.sendMessage(target, { text: rest }); return send('Publié dans la chaîne.'); }
        catch (e) { return send(/forbidden|401|403/i.test(e.message) ? 'Ce compte n’est pas administrateur de cette chaîne.' : 'Échec de la publication.'); }
    }
};
