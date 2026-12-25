/** Données de Ghost en mémoire vive, sauvegardées en différé dans la base (Postgres, Mongo...) et sur disque. */
import { clustered } from './cluster.js';
import fs from 'fs';
import path from 'path';
import store from './lightweight_store.js';

const registry = [];
export const flushPersisted = () => Promise.all(registry.map(p => p.flush().catch(() => {})));

export const refreshPersisted = () => Promise.all(registry.map(p => p.refresh().catch(() => {})));
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
// Fusion à trois voies : on n'applique à la base que ce que CE serveur a changé, sans écraser les autres.
function merge(base, local, remote, depth = 2) {
    if (!isObj(local) || !isObj(remote)) return JSON.stringify(local) === JSON.stringify(base) ? remote : local;
    const out = { ...remote };
    for (const k of new Set([...Object.keys(local), ...Object.keys(base || {})])) {
        if (JSON.stringify(local[k]) === JSON.stringify(base?.[k])) continue;
        if (!(k in local)) delete out[k];
        else out[k] = depth > 1 && isObj(local[k]) && isObj(out[k]) ? merge(base?.[k], local[k], out[k], depth - 1) : local[k];
    }
    return out;
}

export function persisted(name, fallback, file, delay = 3000) {
    let value = JSON.parse(JSON.stringify(fallback));
    try { value = { ...value, ...JSON.parse(fs.readFileSync(file, 'utf8')) }; } catch { /* premier démarrage */ }
    let timer = null, dirty = false;
    let base = {};
    const adopt = next => { for (const k of Object.keys(value)) if (!(k in next)) delete value[k]; Object.assign(value, next); base = JSON.parse(JSON.stringify(next)); };
    const ready = (async () => {
        try { const saved = await store.getSetting('ghost', name); if (saved && typeof saved === 'object') { value = dirty ? { ...saved, ...value } : saved; base = JSON.parse(JSON.stringify(saved)); } }
        catch (e) { console.warn(`[Ghost] lecture de « ${name} » dans la base impossible :`, e.message); }
    })();
    let failures = 0;
    const flush = async () => {
        timer = null; dirty = false;
        try {
            if (clustered) {
                const remote = await store.getSetting('ghost', name);
                if (isObj(remote)) adopt(merge(base, value, remote));
            }
            await fs.promises.mkdir(path.dirname(file), { recursive: true });
            await fs.promises.writeFile(file, JSON.stringify(value), { mode: 0o600 });
            await store.saveSetting('ghost', name, value);
            base = JSON.parse(JSON.stringify(value));
            failures = 0;
        } catch (e) {
            console.warn(`[Ghost] sauvegarde de « ${name} » impossible :`, e.message);
            if (++failures <= 5 && !timer) { dirty = true; timer = setTimeout(flush, Math.min(60000, 8000 * failures)); }   // la base se réveille : on réessaie
        }
    };
    const refresh = async () => { const remote = await store.getSetting('ghost', name); if (isObj(remote)) adopt(merge(base, value, remote)); };
    const api = { get: () => value, ready, flush, refresh, save() { dirty = true; if (!timer) timer = setTimeout(flush, delay); } };
    registry.push(api);
    return api;
}
