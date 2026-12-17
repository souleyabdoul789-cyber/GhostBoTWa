import isAdmin from '../lib/isAdmin.js';
import isOwnerOrSudo from '../lib/isOwner.js';
import { setSwitch, describe } from '../lib/ghost-switch.js';
import { listKeys } from '../lib/ghost-keys.js';
import fs from 'fs';

function status(sock, chatId) {
    const s = Math.floor(process.uptime());
    const up = `${Math.floor(s / 3600)} h ${Math.floor(s % 3600 / 60)} min`;
    const number = String(sock.user?.id || '').split(':')[0].split('@')[0];
    let version = '?';
    try { version = JSON.parse(fs.readFileSync('package.json', 'utf8')).version; } catch { /* ignoré */ }
    return `👻 Ghost : ${describe(chatId, sock.tenantId)}\n📱 Compte connecté : +${number}\n⏱️ En ligne depuis : ${up}\n🧠 Clés Groq : ${listKeys().length}\n🔖 Version : ${version}`;
}

export default {
    command: 'g',
    category: 'admin',
    description: 'Allumer ou éteindre Ghost (il continue d’écouter quand il est éteint)',
    usage: '!G off | !G on | !G off tout | !G on tout | !G',
    agentTool: false,
    async handler(sock, message, args, context = {}) {
        const chatId = message.key.remoteJid;
        const senderId = context.senderId || message.key.participant || chatId;
        const reply = text => sock.sendMessage(chatId, { text }, { quoted: message });
        const action = String(args[0] || '').toLowerCase();
        const all = /^(tout|all|partout)$/i.test(args[1] || '');
        if (!['on', 'off'].includes(action)) return reply(`${status(sock, chatId)}\n\n!G on / !G off (+ « tout » pour tous les chats)`);
        const owner = message.key.fromMe || context.senderIsOwnerOrSudo || await isOwnerOrSudo(senderId, sock, chatId);
        let allowed = owner;
        if (!owner && !all && chatId.endsWith('@g.us')) allowed = Boolean((await isAdmin(sock, chatId, senderId)).isSenderAdmin);
        if (!allowed) return reply('🔒 Seul le propriétaire (ou un admin pour ce groupe) peut faire ça.');
        setSwitch(action === 'on', chatId, all ? 'all' : 'chat', sock.tenantId);
        return reply(action === 'on' ? '👻 Ghost est de retour. Je suis là.' : `😶 Mode silence${all ? ' partout' : ''}. Je reste là, j’écoute, je ne réponds plus. Réveille-moi avec !G on.`);
    }
};
