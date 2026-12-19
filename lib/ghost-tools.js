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

// ---------- lecture d'une page web (protégée contre l'accès aux réseaux internes) ----------
import dns from 'dns';
import http from 'http';
import https from 'https';
import net from 'net';

const mapped = r => { if (r.includes('.')) return r; const [h, l] = r.split(':').map(x => parseInt(x || '0', 16)); return `${h >> 8}.${h & 255}.${l >> 8}.${l & 255}`; };
const isPrivate = ip => {
    if (net.isIPv6(ip)) { const v = ip.toLowerCase(); return v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe80') || v.startsWith('::ffff:') && isPrivate(mapped(v.slice(7))); }
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
};
const safeLookup = (host, opts, cb) => dns.lookup(host, opts, (err, addr, fam) => {
    if (err) return cb(err);
    const list = Array.isArray(addr) ? addr.map(x => x.address) : [addr];
    if (list.some(isPrivate)) return cb(new Error('adresse interne refusée'));
    cb(null, addr, fam);
});
function getOnce(url) {
    return new Promise((resolve, reject) => {
        const u = new URL(url);
        if (!['http:', 'https:'].includes(u.protocol)) return reject(new Error('seuls http et https sont acceptés'));
        if (u.port && !['80', '443'].includes(u.port)) return reject(new Error('port refusé'));
        const bare = u.hostname.replace(/^\[|\]$/g, '');
        if (net.isIP(bare) && isPrivate(bare)) return reject(new Error('adresse interne refusée'));
        const lib = u.protocol === 'https:' ? https : http;
        const req = lib.get(u, { lookup: safeLookup, timeout: 12000, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; GhostBot/1.0)', Accept: 'text/html,text/plain,application/json;q=0.9' } }, res => {
            if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) { res.resume(); return resolve({ redirect: new URL(res.headers.location, u).href }); }
            const type = String(res.headers['content-type'] || '');
            if (!/text|json|xml/i.test(type)) { res.resume(); return reject(new Error(`type de contenu non lisible (${type.split(';')[0] || 'inconnu'})`)); }
            const chunks = []; let size = 0;
            res.on('data', c => { size += c.length; if (size > 1.5e6) { req.destroy(new Error('page trop volumineuse')); } else chunks.push(c); });
            res.on('end', () => resolve({ status: res.statusCode, type, body: Buffer.concat(chunks).toString('utf8') }));
            res.on('error', reject);
        });
        req.on('timeout', () => req.destroy(new Error('délai dépassé')));
        req.on('error', reject);
    });
}
export async function fetchUrl(url) {
    let current = String(url).trim();
    for (let i = 0; i < 4; i++) {
        const r = await getOnce(current);
        if (r.redirect) { current = r.redirect; continue; }
        if (r.status >= 400) throw new Error(`le site a répondu ${r.status}`);
        const title = (r.body.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
        let text = /html/i.test(r.type) ? r.body.replace(/<(script|style|nav|footer|header|noscript|svg)[\s\S]*?<\/\1>/gi, ' ').replace(/<br\s*\/?>|<\/(p|div|li|h\d|tr)>/gi, '\n') : r.body;
        text = strip(text.replace(/<[^>]+>/g, ' ')).replace(/\s{2,}/g, ' ');
        return { url: current, titre: strip(title || ''), texte: text.slice(0, 6000), tronque: text.length > 6000 };
    }
    throw new Error('trop de redirections');
}

// ---------- météo et change (services gratuits sans clé) ----------
const WMO = { 0: 'ciel dégagé', 1: 'plutôt dégagé', 2: 'partiellement nuageux', 3: 'couvert', 45: 'brouillard', 48: 'brouillard givrant', 51: 'bruine légère', 53: 'bruine', 55: 'bruine forte', 61: 'pluie légère', 63: 'pluie', 65: 'pluie forte', 71: 'neige légère', 73: 'neige', 75: 'neige forte', 80: 'averses légères', 81: 'averses', 82: 'averses violentes', 95: 'orage', 96: 'orage avec grêle', 99: 'orage violent avec grêle' };
export async function weather(place) {
    const geo = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=fr`, { signal: timeout(10000) })).json();
    const g = geo?.results?.[0];
    if (!g) throw new Error(`lieu introuvable : ${place}`);
    const w = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${g.latitude}&longitude=${g.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=auto&forecast_days=3`, { signal: timeout(10000) })).json();
    const c = w.current, d = w.daily;
    return { lieu: `${g.name}, ${g.country || ''}`.trim(), maintenant: { temperature: `${c.temperature_2m} °C`, ressenti: `${c.apparent_temperature} °C`, humidite: `${c.relative_humidity_2m} %`, vent: `${c.wind_speed_10m} km/h`, ciel: WMO[c.weather_code] || 'variable' },
        prevision: d.time.map((day, i) => ({ jour: day, min: `${d.temperature_2m_min[i]} °C`, max: `${d.temperature_2m_max[i]} °C`, pluie: `${d.precipitation_probability_max[i]} %`, ciel: WMO[d.weather_code[i]] || 'variable' })) };
}
export async function convertCurrency(amount, from, to) {
    from = String(from).toUpperCase(); to = String(to).toUpperCase();
    const r = await (await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(from)}`, { signal: timeout(10000) })).json();
    const rate = r?.rates?.[to];
    if (r?.result !== 'success' || !rate) throw new Error(`conversion ${from} vers ${to} impossible`);
    return { montant: amount, de: from, vers: to, resultat: Math.round(amount * rate * 100) / 100, taux: rate, mise_a_jour: r.time_last_update_utc };
}
