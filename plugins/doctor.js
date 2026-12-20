import { report, format, reset } from '../lib/ghost-diagnostics.js';
import { tenantCount } from '../lib/tenants.js';

export default {
    command: 'doctor',
    aliases: ['diag'],
    category: 'admin',
    description: 'Diagnostic de Ghost : modèles, quotas, mémoire, erreurs récentes',
    usage: '!doctor | !doctor reset',
    ownerOnly: true,
    agentTool: false,
    async handler(sock, message, args) {
        const chatId = message.key.remoteJid;
        const text = String(args[0] || '').toLowerCase() === 'reset' ? reset() : format(report({ sessions: tenantCount() }));
        await sock.sendMessage(chatId, { text }, { quoted: message });
    }
};
