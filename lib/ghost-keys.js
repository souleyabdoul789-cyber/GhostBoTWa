/** Rotation des clés Groq : GROQ_API_KEY, GROQ_API_KEY_2, GROQ_API_KEY_3. */
const blockedUntil = new Map();

export function listKeys(env = process.env) {
    return [...new Set([env.GROQ_API_KEY, env.GROQ_API_KEY_2, env.GROQ_API_KEY_3, env.GROQ_API_KEY_4, env.GROQ_API_KEY_5]
        .map(k => String(k || '').trim()).filter(Boolean))];
}

export async function fetchWithKeys(url, options, keys, fetchImpl = fetch) {
    if (!keys.length) return fetchImpl(url, options);
    const now = Date.now();
    const ready = keys.filter(k => (blockedUntil.get(k) || 0) <= now);
    let response;
    for (const key of ready.length ? ready : keys.slice(0, 1)) {
        response = await fetchImpl(url, { ...options, headers: { ...options.headers, Authorization: `Bearer ${key}` } });
        if (![401, 403, 429].includes(response.status)) return response;
        const wait = response.status === 429 ? Math.min(15, Number(response.headers?.get?.('retry-after')) || 15) : 3600;
        blockedUntil.set(key, Date.now() + wait * 1000);
        console.warn(`[Ghost] Clé Groq n°${keys.indexOf(key) + 1} refusée (${response.status}), essai suivant.`);
    }
    return response;
}
