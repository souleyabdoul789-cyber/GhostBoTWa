/**
 * Anti-bug : protège les abonnés Premium contre les techniques connues de "crash bot" sur WhatsApp
 * (étudiées sur un bot de bug fourni pour analyse défensive) :
 *   - bombardement Unicode (caractères combinants/zalgo, marques RTL invisibles) répétés des dizaines de milliers de fois
 *     dans un texte, une légende, un nom de fichier ou une position en direct ;
 *   - messages "liste", "interactifs" ou de paiement avec des champs démesurément longs (messageParamsJson, titre, JSON de bouton) ;
 *   - rafales de tels messages envoyées coup sur coup pour saturer le client.
 * Ne bloque jamais un message normal, même long : seule une répétition massive du même caractère ou un champ hors norme déclenche le filtre.
 */
import store from './lightweight_store.js';

const MAX_RUN = 300;           // un même caractère répété plus de 300 fois d'affilée : jamais un texte humain ou IA
const WA_TEXT_MAX = 65536;     // WhatsApp lui-même ne laisse pas un texte normal dépasser ça
const META_MAX = 2000;         // les champs techniques (boutons, JSON interne) n'ont légitimement jamais besoin d'être longs
const META_FIELDS = new Set(['messageParamsJson', 'buttonParamsJson', 'nativeFlowParams', 'footerText', 'title', 'hydratedTemplateId']);

function longestRun(s) {
    let max = 1, run = 1;
    for (let i = 1; i < s.length && max <= MAX_RUN; i++) { run = s[i] === s[i - 1] ? run + 1 : 1; if (run > max) max = run; }
    return max;
}
function scan(node, depth = 0, key = '') {
    if (!node || depth > 6) return null;
    if (typeof node === 'string') {
        const cap = META_FIELDS.has(key) ? META_MAX : WA_TEXT_MAX;
        if (node.length > cap) return `${key || 'champ'} : ${node.length} caractères`;
        if (longestRun(node) > MAX_RUN) return `${key || 'champ'} : caractère répété de façon anormale`;
        return null;
    }
    if (Array.isArray(node)) { for (const v of node) { const r = scan(v, depth + 1, key); if (r) return r; } return null; }
    if (typeof node === 'object') { for (const [k, v] of Object.entries(node)) { const r = scan(v, depth + 1, k); if (r) return r; } return null; }
    return null;
}

const windows = new Map();   // jid -> horodatages des messages à risque reçus récemment
/** On scanne tout le conteneur du message : un texte normal, même long, ne contient jamais
 *  un même caractère répété 300 fois d'affilée ni un seul champ de plus de 8000 caractères. */
export function isAttackPayload(message) {
    const m = message?.message;
    if (!m) return null;
    const direct = m.ephemeralMessage?.message || m.viewOnceMessage?.message || m.viewOnceMessageV2?.message || m;
    return scan(direct);
}
/** true si ce correspondant a envoyé plusieurs messages à risque en quelques secondes (rafale). */
export function isFlood(jid) {
    const now = Date.now(), hits = (windows.get(jid) || []).filter(t => now - t < 8000);
    if (hits.length > 1000) windows.clear();
    windows.set(jid, hits);
    return hits.length >= 3;
}
function markRisky(jid) { const now = Date.now(); windows.set(jid, [...(windows.get(jid) || []).filter(t => now - t < 8000), now]); }

const LOG_MAX = 50;
async function log(number, entry) {
    const list = ((await store.getSetting('antibug', number)) || []).slice(-(LOG_MAX - 1));
    list.push(entry);
    await store.saveSetting('antibug', number, list);
}
export const antibugLog = async number => (await store.getSetting('antibug', number)) || [];
export const ENABLED_DEFAULT = true;
export async function antibugState(number) {
    const v = await store.getSetting('antibug-off', number);
    return !v;
}
export const setAntibug = (number, on) => store.saveSetting('antibug-off', number, on ? null : true);

/** Installe le filtre sur la réception du socket d'un abonné Premium. isPremium(number) décide si la protection s'applique. */
export function attachAntiBug(sock, number, isPremium) {
    if (sock.__antibug) return;
    sock.__antibug = true;
    sock.ev.on('messages.upsert', async ({ messages }) => {
        if (!(await isPremium(number)) || !(await antibugState(number))) return;
        for (const message of messages || []) {
            if (message.key?.fromMe) continue;
            const reason = isAttackPayload(message);
            if (!reason) continue;
            const from = message.key.remoteJid;
            markRisky(from);
            const flood = isFlood(from);
            await log(number, { t: new Date().toISOString(), from, reason, flood });
            // Rien n'est transmis à l'agent ni affiché : ni le contenu piégé, ni son origine précise, ne doivent remonter plus loin.
            message.message = null;
            if (flood) try { await sock.updateBlockStatus(from, 'block'); } catch { /* pas critique */ }
        }
    });
}
