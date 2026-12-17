import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

export function hashIdentity(value) {
    return createHash('sha256').update(String(value || '')).digest('hex').slice(0, 16);
}

export function createHistoryLogger({ file }) {
    let queue = Promise.resolve();
    return {
        append(event) {
            const operation = queue.then(async () => {
                await fs.mkdir(path.dirname(file), { recursive: true });
                const handle = await fs.open(file, 'a', 0o600);
                try {
                    await handle.writeFile(`${JSON.stringify({ at: new Date().toISOString(), ...event })}\n`, 'utf8');
                } finally {
                    await handle.close();
                }
            });
            queue = operation.catch(() => {});
            return operation;
        },
        async recentFor(senderId, limit = 10) {
            let content;
            try { content = await fs.readFile(file, 'utf8'); }
            catch { return []; }
            const wanted = hashIdentity(senderId);
            return content.split(/\r?\n/).filter(Boolean).slice(-500).reverse().flatMap(line => {
                try {
                    const item = JSON.parse(line);
                    return item.senderHash === wanted ? [item] : [];
                } catch { return []; }
            }).slice(0, Math.max(1, Math.min(20, Number(limit) || 10)));
        }
    };
}
