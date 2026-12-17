import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTaskStore } from '../lib/ghost-task-store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const store = createTaskStore({ file: path.join(__dirname, '..', 'data', 'ghost-tasks.json') });

function parseBody(rawText) {
    return String(rawText || '').trim().replace(/^[.!/#]tasks?\s*/i, '');
}
function formatTask(task) {
    const due = task.dueAt ? new Date(task.dueAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : 'sans échéance';
    const status = task.status === 'completed' ? 'terminée (confirmée par toi)' : 'à faire';
    return `• [${task.id}] ${task.title}\n  Échéance : ${due}\n  État : ${status}`;
}

export default {
    command: 'tasks',
    aliases: ['task', 'taches', 'tâches'],
    category: 'productivité',
    description: 'Créer, lister, terminer ou annuler tes tâches privées',
    usage: '.tasks add <date ISO avec fuseau> | <titre> ; .tasks list ; .tasks done <id> | <résultat confirmé> ; .tasks cancel <id>',
    async handler(sock, message, _args, context) {
        const { chatId, senderId, isGroup } = context;
        if (isGroup) {
            await sock.sendMessage(chatId, { text: 'La liste de tâches est privée. Écris-moi directement en privé pour la gérer.' }, { quoted: message });
            return;
        }
        const body = parseBody(context.rawText);
        const [actionRaw = 'help', ...rest] = body.split(/\s+/);
        const action = actionRaw.toLowerCase();
        const remainder = rest.join(' ').trim();

        if (action === 'add' || action === 'ajouter') {
            const split = remainder.indexOf('|');
            const left = split >= 0 ? remainder.slice(0, split).trim() : 'sans-date';
            const title = split >= 0 ? remainder.slice(split + 1).trim() : remainder;
            const dueAt = left.toLowerCase() === 'sans-date' ? null : left;
            const task = await store.create(senderId, title, dueAt);
            await sock.sendMessage(chatId, { text: `Tâche enregistrée.\n${formatTask(task)}\n\nAucune exécution automatique n'est promise : tu peux consulter ou confirmer son résultat avec .tasks list / .tasks done.` }, { quoted: message });
            return;
        }
        if (action === 'list' || action === 'liste') {
            const tasks = await store.list(senderId);
            await sock.sendMessage(chatId, { text: tasks.length ? `Tes tâches :\n\n${tasks.map(formatTask).join('\n\n')}` : 'Aucune tâche enregistrée.' }, { quoted: message });
            return;
        }
        if (action === 'done' || action === 'termine' || action === 'terminer') {
            const split = remainder.indexOf('|');
            if (split < 0) throw new Error('Format : .tasks done ID | résultat que tu confirmes');
            const id = remainder.slice(0, split).trim();
            const result = remainder.slice(split + 1).trim();
            const task = await store.complete(senderId, id, result);
            await sock.sendMessage(chatId, { text: `Tâche marquée terminée sur ta confirmation :\n${formatTask(task)}\nRésultat déclaré : ${task.result}\nVérification : confirmation du propriétaire de la tâche, pas une vérification indépendante de Ghost.` }, { quoted: message });
            return;
        }
        if (action === 'cancel' || action === 'annuler') {
            const removed = await store.cancel(senderId, remainder.split(/\s+/)[0]);
            await sock.sendMessage(chatId, { text: removed ? 'Tâche annulée.' : 'Tâche introuvable.' }, { quoted: message });
            return;
        }

        await sock.sendMessage(chatId, {
            text: 'Gestion des tâches (privée) :\n' +
                '• Ajouter : .tasks add 2026-12-11T18:00:00+01:00 | Réviser les maths\n' +
                '• Sans date : .tasks add sans-date | Préparer le cours\n' +
                '• Lister : .tasks list\n' +
                '• Confirmer : .tasks done ID | Résultat obtenu\n' +
                '• Annuler : .tasks cancel ID\n\n' +
                'Une tâche n’est jamais déclarée terminée automatiquement. La confirmation vient de toi.'
        }, { quoted: message });
    }
};
