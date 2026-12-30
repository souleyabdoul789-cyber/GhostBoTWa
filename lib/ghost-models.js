/**
 * Routeur de modèles Groq : plusieurs modèles, chacun avec son propre quota.
 * - découverte automatique des modèles réellement disponibles (les retirés sont écartés) ;
 * - un modèle « fixe » par utilisateur, tiré au hasard selon la capacité restante ;
 * - suivi des tokens par minute et par jour, délais d'attente (429), relais vers un autre modèle ;
 * - l'historique est conservé côté Ghost : n'importe quel modèle peut reprendre la conversation.
 */
import { fetchWithKeys, listKeys } from './ghost-keys.js';

const PLAN = String(process.env.GHOST_GROQ_PLAN || 'free').toLowerCase();
const LIMITS = PLAN === 'developer' ? { rpm: 1000, tpm: 250000, tpd: 5e7 } : { rpm: 30, tpm: 8000, tpd: 200000 };
const PREFERRED = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'];
const WEIGHT = [[/gpt-oss-120b/, 1.0], [/gpt-oss-20b/, 0.9], [/qwen/, 0.5]];
const NOT_CHAT = /whisper|tts|orpheus|playai|guard|safeguard|compound|embed|distil|vision|prompt/i;
const MAX_WAIT = Number(process.env.GHOST_MAX_WAIT_MS) || 45000;
export const PROMPT_BUDGET = Number(process.env.GHOST_PROMPT_BUDGET) || (PLAN === 'developer' ? 24000 : 5200);
const day = () => new Date().toISOString().slice(0, 10);
const st = new Map();               // id -> état
const prefs = new Map();            // utilisateur -> { model, day }
const errors = [];                  // journal circulaire pour le diagnostic
let known = null, discoveredAt = 0;

const state = id => { if (!st.has(id)) st.set(id, { id, minute: [], dayKey: day(), dayTokens: 0, until: 0, dead: 0, ok: 0, fail: 0, last: '', remaining: null, remainingAt: 0 }); const s = st.get(id); if (s.dayKey !== day()) { s.dayKey = day(); s.dayTokens = 0; } return s; };
const weightOf = id => (WEIGHT.find(([r]) => r.test(id)) || [0, 0.6])[1];
export const noteError = (kind, message) => { errors.push({ t: Date.now(), kind, message: String(message).slice(0, 220) }); if (errors.length > 60) errors.shift(); };

/** « 7.66s », « 1m2.5s », « 450ms » -> secondes */
export function parseDuration(text) {
    if (text == null) return null;
    const s = String(text); let total = 0, found = false;
    for (const m of s.matchAll(/(\d+(?:\.\d+)?)\s*(ms|h|m|s)/g)) { found = true; total += Number(m[1]) * ({ ms: .001, s: 1, m: 60, h: 3600 })[m[2]]; }
    return found ? total : (Number.isFinite(Number(s)) ? Number(s) : null);
}

function baseUrl(apiUrl) { return String(apiUrl).replace(/\/chat\/completions.*$/, ''); }

/** Liste des modèles de chat réellement disponibles (rafraîchie toutes les 30 min). */
export async function discover(apiUrl) {
    if (known && Date.now() - discoveredAt < 1800000) return known;
    const fromEnv = String(process.env.GHOST_MODELS || '').split(',').map(x => x.trim()).filter(Boolean);
    let ids = [];
    try {
        const r = await fetchWithKeys(`${baseUrl(apiUrl)}/models`, { headers: {}, signal: AbortSignal.timeout(8000) }, listKeys());
        if (r.ok) ids = ((await r.json()).data || []).map(m => m.id).filter(id => id && !NOT_CHAT.test(id));
        else noteError('models', `liste des modèles : ${r.status}`);
    } catch (e) { noteError('models', e.message); }
    let pool = fromEnv.length ? fromEnv : [...PREFERRED.filter(id => !ids.length || ids.includes(id)), ...ids.filter(id => /^qwen\//i.test(id))];
    const configured = String(process.env.GROQ_MODEL || '').trim();
    if (configured && (!ids.length || ids.includes(configured)) && !pool.includes(configured)) pool.push(configured);
    pool = [...new Set(pool)].filter(id => !ids.length || ids.includes(id) || fromEnv.includes(id)).slice(0, 6);
    if (!pool.length) pool = PREFERRED;
    known = pool; discoveredAt = Date.now();
    console.log(`[Modèles] disponibles : ${pool.join(', ')}`);
    return pool;
}
export const resetModels = () => { known = null; for (const s of st.values()) { s.until = 0; s.dead = 0; s.fail = 0; } };

function eligible(s, need) {
    const now = Date.now();
    if (s.dead > now || s.until > now) return false;
    s.minute = s.minute.filter(x => now - x.t < 60000);
    const used = s.minute.reduce((n, x) => n + x.tokens, 0);
    if (used + need > LIMITS.tpm * 0.85) return false;
    if (s.minute.length >= LIMITS.rpm * 0.9) return false;
    if (s.dayTokens + need > LIMITS.tpd * 0.93) return false;
    if (s.remaining != null && now - s.remainingAt < 20000 && s.remaining < need) return false;
    return true;
}
function waitTime(ids) {
    const now = Date.now(); let best = Infinity;
    for (const id of ids) { const s = state(id); best = Math.min(best, Math.max(s.until, s.dead < now + 3600000 ? s.dead : 0, s.minute.length ? s.minute[0].t + 60000 : 0) - now); }
    return Number.isFinite(best) ? Math.max(0, best) : 60000;
}

/** Choisit le modèle d'un utilisateur : le sien s'il est disponible, sinon tirage pondéré par la capacité restante. */
export async function pickModel(apiUrl, userKey, need, tried = new Set()) {
    const pool = await discover(apiUrl);
    for (let round = 0; round < 2; round++) {
        const pref = prefs.get(userKey);
        if (pref && pref.day === day() && !tried.has(pref.model) && pool.includes(pref.model) && eligible(state(pref.model), need)) return pref.model;
        const open = pool.filter(id => !tried.has(id) && eligible(state(id), need));
        if (open.length) {
            const weights = open.map(id => weightOf(id) * Math.max(0.05, 1 - state(id).dayTokens / LIMITS.tpd));
            let r = Math.random() * weights.reduce((a, b) => a + b, 0), chosen = open[0];
            for (let i = 0; i < open.length; i++) { r -= weights[i]; if (r <= 0) { chosen = open[i]; break; } }
            if (userKey) prefs.set(userKey, { model: chosen, day: day() });
            return chosen;
        }
        const wait = waitTime(pool.filter(id => !tried.has(id)));
        if (round === 0 && wait <= MAX_WAIT) await new Promise(r => setTimeout(r, wait + 300)); else break;
    }
    return null;
}

export function recordOk(id, usage, headers) {
    const s = state(id), tokens = Number(usage?.total_tokens) || 0;
    if (tokens) { s.minute.push({ t: Date.now(), tokens }); s.dayTokens += tokens; }
    s.ok++; s.fail = 0;
    const rem = headers?.get?.('x-ratelimit-remaining-tokens');
    if (rem != null && Number.isFinite(Number(rem))) { s.remaining = Number(rem); s.remainingAt = Date.now(); }
}
export function recordFail(id, status, headers, body = '') {
    const s = state(id), text = String(body).slice(0, 300), now = Date.now();
    s.last = `${status} ${text}`.slice(0, 160);
    noteError(`modèle ${id}`, s.last);
    if ((status === 400 || status === 404) && /decommission|no longer supported|not found|does not exist|invalid model/i.test(text)) { s.dead = now + 86400000; resetDiscovery(); return 'dead'; }
    if (status === 413) return 'toolarge';           // requête plus grosse que le plafond du modèle : on la réduit, le modèle n'y est pour rien
    if (status === 429) {
        let wait = parseDuration(headers?.get?.('retry-after')) ?? parseDuration((text.match(/try again in ([\dhms.]+)/i) || [])[1]) ?? 20;
        if (/per day|tokens per day|TPD/i.test(text)) s.dayTokens = LIMITS.tpd;
        s.until = now + Math.min(wait, 3600) * 1000 + 500; return 'limit';
    }
    if (status >= 500 || status === 0) { s.fail++; s.until = now + Math.min(120, 15 * s.fail) * 1000; return 'down'; }
    return 'other';
}
const resetDiscovery = () => { known = null; };

export function stats() {
    const now = Date.now();
    return { plan: PLAN, limits: LIMITS, models: [...st.values()].map(s => ({ id: s.id, jour: `${s.dayTokens}/${LIMITS.tpd}`, minute: s.minute.filter(x => now - x.t < 60000).reduce((n, x) => n + x.tokens, 0), ok: s.ok, echecs: s.fail, attente_s: Math.max(0, Math.round((s.until - now) / 1000)), retire: s.dead > now, derniere_erreur: s.last })), utilisateurs_assignes: prefs.size, erreurs_recentes: errors.slice(-12) };
}

/** Petite complétion sans outils (génération de questions, résumés...) sur le modèle le plus économique. */
export async function complete(apiUrl, messages, { userKey = 'system', maxTokens = 900, json = false } = {}) {
    const tried = new Set();
    for (let i = 0; i < 3; i++) {
        const model = await pickModel(apiUrl, userKey, 1500 + maxTokens, tried);
        if (!model) break; tried.add(model);
        const body = { model, messages, max_completion_tokens: maxTokens, temperature: 0.8, stream: false, ...(/gpt-oss/.test(model) ? { reasoning_effort: 'low' } : {}), ...(json ? { response_format: { type: 'json_object' } } : {}) };
        const r = await fetchWithKeys(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(40000) }, listKeys()).catch(e => ({ ok: false, status: 0, text: async () => e.message, headers: null }));
        if (r.ok) { const j = await r.json(); recordOk(model, j.usage, r.headers); return j.choices?.[0]?.message?.content || ''; }
        recordFail(model, r.status, r.headers, await r.text().catch(() => ''));
    }
    throw new Error('aucun modèle disponible');
}

const userHits = new Map();
/** Limite horaire par utilisateur public : un seul compte ne peut pas vider le quota de tous les autres. */
// Comptes Premium : aucune limite de Ghost, seules celles du fournisseur d'IA s'appliquent.
export const unlimited = new Set();
export function allowUser(key, max = Number(process.env.GHOST_USER_LIMIT_PER_HOUR) || 60) {
    if (!key) return true;
    if (unlimited.has(String(key).split('|')[0])) return true;
    const now = Date.now(), list = (userHits.get(key) || []).filter(t => now - t < 3600000);
    if (list.length >= max) { userHits.set(key, list); return false; }
    list.push(now); userHits.set(key, list); return true;
}
