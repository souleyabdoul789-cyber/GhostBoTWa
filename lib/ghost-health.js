/** Santé du processus : retard de la boucle d'événements et fermetures de sessions par code. */
const lags = [], closes = [];
let last = Date.now();
setInterval(() => { const now = Date.now(), lag = now - last - 500; last = now; lags.push({ t: now, lag: Math.max(0, lag) }); while (lags.length > 1200) lags.shift(); }, 500).unref();
export const noteClose = code => { closes.push({ t: Date.now(), code: code ?? 'inconnu' }); while (closes.length > 400) closes.shift(); };
export function healthStats() {
    const now = Date.now(), recent = lags.filter(x => now - x.t < 600000).map(x => x.lag).sort((a, b) => a - b);
    const byCode = {}; for (const c of closes) if (now - c.t < 3600000) byCode[c.code] = (byCode[c.code] || 0) + 1;
    return { retard_boucle_ms: { p95: recent[Math.floor(recent.length * 0.95)] || 0, max: recent.at(-1) || 0 }, fermetures_derniere_heure: byCode };
}
