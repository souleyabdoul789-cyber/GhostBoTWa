import fs from 'fs/promises';
import path from 'path';

const FILE = path.join(process.cwd(), 'data', 'ghost-friends.json');
let queue = Promise.resolve();

export function learn(friend, text) {
    const nick = text.match(/appelle[- ]moi\s+([\p{L}\p{N} _-]{2,30})/iu);
    if (nick) friend.nickname = nick[1].trim();
    const like = text.match(/\b(?:j'aime|j'adore|je kiffe)\s+([^.!?\n]{2,60})/i);
    if (like && !/\bpas\b/i.test(like[1])) friend.likes = [...new Set([...(friend.likes || []), like[1].trim()])].slice(-8);
}

/** Met à jour la fiche d'un ami et renvoie son résumé. allowed=false efface la fiche. */
export function meet(id, name, text, { allowed = true, direct = false, file = FILE } = {}) {
    const job = queue.then(async () => {
        let all = {};
        try { all = JSON.parse(await fs.readFile(file, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
        if (!allowed) delete all[id];
        else {
            const friend = all[id] ||= { since: new Date().toISOString().slice(0, 10), count: 0 };
            friend.name = name;
            friend.count++;
            if (direct) learn(friend, text.replace(/[’]/g, "'"));
        }
        await fs.mkdir(path.dirname(file), { recursive: true });
        await fs.writeFile(file, JSON.stringify(all), { mode: 0o600 });
        const f = all[id];
        return f ? `Tu parles à ${f.nickname || f.name}, connu depuis le ${f.since}, ${f.count} messages.${f.likes ? ` Aime : ${f.likes.join(', ')}.` : ''}` : '';
    });
    queue = job.catch(() => {});
    return job;
}
