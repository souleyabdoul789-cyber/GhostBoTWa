import fs from 'node:fs/promises';
import path from 'node:path';

const MAX_FACTS_PER_USER = 40;
const MAX_FACT_LENGTH = 300;
const OWNER_ID_LIMIT = 140;

export function parseMemoryCommand(value) {
    const text = String(value || '').trim().replace(/[.!?]+$/u, '').trim();
    let match = text.match(/^(?:@?ghost[, :]+)?(?:retiens|mémorise|memorise|souviens-toi)(?: bien)?(?: que)?\s+(.+)$/iu);
    if (match) return { type: 'remember', fact: match[1].trim() };

    if (/^(?:@?ghost[, :]+)?(?:qu['’]est-ce que tu as retenu de moi|que sais-tu de moi|rappelle-moi mes souvenirs)$/iu.test(text)) {
        return { type: 'list' };
    }
    if (/^(?:@?ghost[, :]+)?(?:oublie tout(?: ce que tu as retenu)?|oublie mes souvenirs|efface tous mes souvenirs|supprime toute ma mémoire)$/iu.test(text)) {
        return { type: 'forget_all' };
    }
    match = text.match(/^(?:@?ghost[, :]+)?(?:oublie|supprime de ta mémoire)(?: le fait que)?\s+(.+)$/iu);
    if (match) return { type: 'forget_matching', query: match[1].trim() };
    return null;
}

export function isSensitiveMemoryFact(value) {
    const text = String(value || '');
    return /(?:mot de passe|password|code secret|code de vérification|code whatsapp|pin\b|code pin|carte bancaire|numéro de carte|adresse exacte|coordonnées privées|dossier médical|maladie|médicament|traitement médical)/iu.test(text)
        || /(?:\+\d[\d\s().-]{6,}\d|\b\d{9,14}\b)/u.test(text);
}

export function createLongMemoryStore({ file }) {
    let queue = Promise.resolve();

    async function read() {
        try {
            const data = JSON.parse(await fs.readFile(file, 'utf8'));
            return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
        } catch {
            return {};
        }
    }

    async function write(data) {
        await fs.mkdir(path.dirname(file), { recursive: true });
        const temp = `${file}.tmp`;
        await fs.writeFile(temp, JSON.stringify(data, null, 2), { mode: 0o600 });
        await fs.rename(temp, file);
    }

    function serial(operation) {
        const next = queue.then(operation);
        queue = next.catch(() => {});
        return next;
    }

    function ownerKey(ownerId) {
        const key = String(ownerId || '').trim().slice(0, OWNER_ID_LIMIT);
        if (!key) throw new Error('Identifiant de propriétaire manquant.');
        return key;
    }

    return {
        async list(ownerId) {
            const data = await read();
            const facts = data[ownerKey(ownerId)];
            return Array.isArray(facts) ? facts.filter(item => typeof item?.text === 'string').slice(-MAX_FACTS_PER_USER) : [];
        },
        async add(ownerId, value) {
            const fact = String(value || '').trim().replace(/\s+/g, ' ');
            if (!fact || fact.length > MAX_FACT_LENGTH) throw new Error(`Le souvenir doit contenir entre 1 et ${MAX_FACT_LENGTH} caractères.`);
            if (isSensitiveMemoryFact(fact)) throw new Error('Ce contenu semble sensible. Je ne le conserve pas en mémoire longue.');
            return serial(async () => {
                const data = await read();
                const key = ownerKey(ownerId);
                const facts = Array.isArray(data[key]) ? data[key] : [];
                const normalized = fact.toLocaleLowerCase('fr');
                if (facts.some(item => String(item.text).toLocaleLowerCase('fr') === normalized)) {
                    return { added: false, count: facts.length };
                }
                facts.push({ id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, text: fact, createdAt: new Date().toISOString() });
                data[key] = facts.slice(-MAX_FACTS_PER_USER);
                await write(data);
                return { added: true, count: data[key].length };
            });
        },
        async forgetAll(ownerId) {
            return serial(async () => {
                const data = await read();
                const key = ownerKey(ownerId);
                const removed = Array.isArray(data[key]) ? data[key].length : 0;
                delete data[key];
                await write(data);
                return removed;
            });
        },
        async forgetMatching(ownerId, query) {
            const needle = String(query || '').trim().toLocaleLowerCase('fr');
            if (!needle) throw new Error('Précise le souvenir à oublier.');
            return serial(async () => {
                const data = await read();
                const key = ownerKey(ownerId);
                const before = Array.isArray(data[key]) ? data[key] : [];
                data[key] = before.filter(item => !String(item.text).toLocaleLowerCase('fr').includes(needle));
                const removed = before.length - data[key].length;
                if (!data[key].length) delete data[key];
                await write(data);
                return removed;
            });
        }
    };
}
