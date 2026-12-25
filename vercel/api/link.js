import { servers, call } from './_r.js';

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée.' });
    const states = await Promise.all(Object.keys(servers()).map(async s => ({ s, r: await call(s, '/api/cluster', { timeout: 6000 }) })));
    // le serveur le moins rempli d'abord
    const queue = states.filter(x => x.r?.data?.room).sort((a, b) => a.r.data.count / a.r.data.capacity - b.r.data.count / b.r.data.capacity).map(x => x.s);
    const tried = new Set();
    let last = { status: 503, data: { error: 'Tous les serveurs sont pleins ou indisponibles. Réessaie plus tard.' } };
    while (queue.length) {
        const s = queue.shift();
        if (tried.has(s)) continue;
        tried.add(s);
        const r = await call(s, '/api/link', { body: req.body, req });
        if (!r) continue;
        if (r.status === 200) return res.status(200).json({ ...r.data, s });
        last = r;
        if (r.data.owner && servers()[r.data.owner]) queue.unshift(r.data.owner);
        else if (r.status !== 503) break;
    }
    res.status(last.status).json({ error: last.data.error });
}
