import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

export function createTaskStore({ file }) {
    let queue = Promise.resolve();

    async function read() {
        try {
            const parsed = JSON.parse(await fs.readFile(file, 'utf8'));
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }
    async function write(tasks) {
        await fs.mkdir(path.dirname(file), { recursive: true });
        const temp = `${file}.tmp`;
        await fs.writeFile(temp, JSON.stringify(tasks, null, 2), { mode: 0o600 });
        await fs.rename(temp, file);
    }
    function serial(operation) {
        const next = queue.then(operation);
        queue = next.catch(() => {});
        return next;
    }
    function key(ownerId) {
        const value = String(ownerId || '').trim();
        if (!value) throw new Error('Identifiant de propriétaire manquant.');
        return value;
    }

    return {
        async create(ownerId, title, dueAt = null) {
            const name = String(title || '').trim().replace(/\s+/g, ' ');
            if (name.length < 3 || name.length > 180) throw new Error('Le titre doit contenir entre 3 et 180 caractères.');
            let due = null;
            if (dueAt) {
                const parsed = new Date(dueAt);
                if (!Number.isFinite(parsed.getTime())) throw new Error('Date invalide. Utilise un ISO 8601 avec fuseau, par exemple 2026-12-11T18:00:00+01:00.');
                due = parsed.toISOString();
            }
            return serial(async () => {
                const tasks = await read();
                const task = {
                    id: randomUUID().slice(0, 8),
                    ownerId: key(ownerId),
                    title: name,
                    dueAt: due,
                    status: 'open',
                    createdAt: new Date().toISOString(),
                    completedAt: null,
                    result: null,
                    verification: null
                };
                tasks.push(task);
                await write(tasks);
                return task;
            });
        },
        async list(ownerId) {
            const owner = key(ownerId);
            return (await read()).filter(task => task.ownerId === owner).sort((a, b) => String(a.dueAt || a.createdAt).localeCompare(String(b.dueAt || b.createdAt)));
        },
        async complete(ownerId, id, result) {
            const owner = key(ownerId);
            const note = String(result || '').trim().slice(0, 500);
            if (!note) throw new Error('Ajoute une courte note de résultat confirmée.');
            return serial(async () => {
                const tasks = await read();
                const task = tasks.find(item => item.id === String(id) && item.ownerId === owner);
                if (!task) throw new Error('Tâche introuvable pour ce compte.');
                task.status = 'completed';
                task.completedAt = new Date().toISOString();
                task.result = note;
                task.verification = { method: 'owner_confirmation', verifiedAt: task.completedAt };
                await write(tasks);
                return task;
            });
        },
        async cancel(ownerId, id) {
            const owner = key(ownerId);
            return serial(async () => {
                const tasks = await read();
                const index = tasks.findIndex(item => item.id === String(id) && item.ownerId === owner);
                if (index < 0) return false;
                tasks.splice(index, 1);
                await write(tasks);
                return true;
            });
        }
    };
}
