/** Données de Ghost en mémoire vive, sauvegardées en différé dans la base (Postgres, Mongo...) et sur disque. */
import fs from 'fs';
import path from 'path';
import store from './lightweight_store.js';

export function persisted(name, fallback, file, delay = 3000) {
    let value = JSON.parse(JSON.stringify(fallback));
    try { value = { ...value, ...JSON.parse(fs.readFileSync(file, 'utf8')) }; } catch { /* premier démarrage */ }
    let timer = null, dirty = false;
    const ready = (async () => {
        try { const saved = await store.getSetting('ghost', name); if (saved && typeof saved === 'object') value = dirty ? { ...saved, ...value } : saved; }
        catch (e) { console.warn(`[Ghost] lecture de « ${name} » dans la base impossible :`, e.message); }
    })();
    const flush = async () => {
        timer = null; dirty = false;
        try {
            await fs.promises.mkdir(path.dirname(file), { recursive: true });
            await fs.promises.writeFile(file, JSON.stringify(value), { mode: 0o600 });
            await store.saveSetting('ghost', name, value);
        } catch (e) { console.warn(`[Ghost] sauvegarde de « ${name} » impossible :`, e.message); }
    };
    return { get: () => value, ready, flush, save() { dirty = true; if (!timer) timer = setTimeout(flush, delay); } };
}
