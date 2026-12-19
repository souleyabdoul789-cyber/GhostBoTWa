/** Outils natifs de Ghost : recherche web et génération d'images. */
import { fetchWithKeys, listKeys } from './ghost-keys.js';

const timeout = ms => AbortSignal.timeout(ms);
const strip = s => String(s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, ' ').trim();

async function viaGroq(query) {
    const keys = listKeys();
    if (!keys.length) throw new Error('pas de clé');
    const r = await fetchWithKeys('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: timeout(25000),
        body: JSON.stringify({ model: process.env.GHOST_SEARCH_MODEL || 'groq/compound-mini', messages: [
            { role: 'system', content: 'Recherche sur le web et réponds en français, factuellement et brièvement. Cite les sites sources par leur nom de domaine.' },
            { role: 'user', content: query }] })
    }, keys);
    if (!r.ok) throw new Error(`groq ${r.status}`);
    const text = (await r.json())?.choices?.[0]?.message?.content;
    if (!text) throw new Error('réponse vide');
    return text.slice(0, 3000);
}
async function viaDuck(query) {
    const r = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`, { headers: { 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) Gecko/20100101 Firefox/125.0' }, signal: timeout(12000) });
    if (!r.ok) throw new Error(`ddg ${r.status}`);
    const html = await r.text();
    const out = [];
    for (const m of html.matchAll(/<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g)) {
        let url = m[1]; const u = url.match(/uddg=([^&]+)/); if (u) url = decodeURIComponent(u[1]);
        out.push(`${strip(m[2])} : ${strip(m[3])} (${url})`);
        if (out.length >= 5) break;
    }
    if (!out.length) throw new Error('aucun résultat');
    return out.join('\n');
}
async function viaWiki(query) {
    const r = await fetch(`https://fr.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&srlimit=3&origin=*`, { signal: timeout(10000) });
    const items = (await r.json())?.query?.search || [];
    if (!items.length) throw new Error('aucun résultat');
    return items.map(i => `${i.title} : ${strip(i.snippet)} (https://fr.wikipedia.org/wiki/${encodeURIComponent(i.title.replace(/ /g, '_'))})`).join('\n');
}
export async function webSearch(query) {
    const errors = [];
    for (const [name, fn] of [['groq', viaGroq], ['duckduckgo', viaDuck], ['wikipedia', viaWiki]]) {
        try { return { source: name, resultats: await fn(String(query).slice(0, 300)) }; } catch (e) { errors.push(`${name}: ${e.message}`); }
    }
    return { error: `Recherche impossible (${errors.join(' ; ')}).` };
}

const imageHits = new Map();
export async function generateImage(prompt, who = '') {
    const now = Date.now(), list = (imageHits.get(who) || []).filter(x => now - x < 3600000);
    if (list.length >= 6) throw new Error('Limite de 6 images par heure atteinte.');
    imageHits.set(who, [...list, now]);
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(String(prompt).slice(0, 400))}?width=1024&height=1024&nologo=true&seed=${Math.floor(Math.random() * 1e6)}`;
    const r = await fetch(url, { signal: timeout(60000) });
    if (!r.ok || !String(r.headers.get('content-type') || '').startsWith('image/')) throw new Error(`le service d’images a répondu ${r.status}`);
    return Buffer.from(await r.arrayBuffer());
}
