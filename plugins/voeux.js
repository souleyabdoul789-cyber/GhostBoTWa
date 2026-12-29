import store from '../lib/lightweight_store.js';
import * as cluster from '../lib/cluster.js';
import { numberOf, isAdmin } from '../lib/ghost-bridge.js';

export default {
    command: 'voeux', category: 'owner', agentTool: false,
    description: 'Vœux d’anniversaire reçus sur le site (propriétaire)', usage: '!voeux | !voeux ok <n|tout> | !voeux non <n>',
    async handler(sock, message, args) {
        const send = text => sock.sendMessage(message.key.remoteJid, { text }, { quoted: message });
        if (!message.key.fromMe || !isAdmin(numberOf(sock))) return send('Réservé au propriétaire.');
        const wait = (await cluster.listSettings('wishes')).filter(([, w]) => !w.ok), action = args[0], n = parseInt(args[1], 10);
        if (action === 'ok' || action === 'non') {
            for (const [k, w] of args[1] === 'tout' && action === 'ok' ? wait : wait.slice(n - 1, n)) await store.saveSetting('wishes', k, action === 'ok' ? { ...w, ok: true } : null);
            return send('C’est fait.');
        }
        return send(wait.length ? `${wait.slice(0, 20).map(([, w], i) => `${i + 1}. ${w.name} : ${w.text}`).join('\n')}\n\n!voeux ok <n> | !voeux ok tout | !voeux non <n>` : 'Aucun vœu en attente.');
    }
};
