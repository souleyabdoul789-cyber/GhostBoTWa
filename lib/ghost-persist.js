/** Données de Ghost en mémoire vive, sauvegardées en différé dans la base (Postgres, Mongo...) et sur disque. */
import fs from 'fs';
import path from 'path';
import store from './lightweight_store.js';

const registry = [];
export const flushPersisted = () => Promise.all(registry.map(p => p.flush().catch(() => {})));

export function persisted(name, fallback, file, delay = 3000) {
    let value = JSON.parse(JSON.stringify(fallback));
    try { value = { ...value, ...JSON.parse(fs.readFileSync(file, 'utf8')) }; } catch { /* premier démarrage */ }
    let timer = null, dirty = false;
    const ready = (async () => {
        try { const saved = await store.getSetting('ghost', name); if (saved && typeof saved === 'object') value = dirty ? { ...saved, ...value } : saved; }
        catch (e) { console.warn(`[Ghost] lecture de « ${name} » dans la base impossible :`, e.message); }
    })();
    let failures = 0;
    const flush = async () => {
        timer = null; dirty = false;
        try {
            await fs.promises.mkdir(path.dirname(file), { recursive: true });
            await fs.promises.writeFile(file, JSON.stringify(value), { mode: 0o600 });
            await store.saveSetting('ghost', name, value);
            failures = 0;
        } catch (e) {
            console.warn(`[Ghost] sauvegarde de « ${name} » impossible :`, e.message);
            if (++failures <= 5 && !timer) { dirty = true; timer = setTimeout(flush, Math.min(60000, 8000 * failures)); }   // la base se réveille : on réessaie
        }
    };
    const api = { get: () => value, ready, flush, save() { dirty = true; if (!timer) timer = setTimeout(flush, delay); } };
    registry.push(api);
    return api;
}
