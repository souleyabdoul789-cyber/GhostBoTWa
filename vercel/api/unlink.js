import { servers, call } from './_r.js';

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée.' });
    const home = req.body?.s;
    const ids = Object.keys(servers()).sort((a, b) => (b === home) - (a === home));
    for (const s of ids) {
        const r = await call(s, '/api/unlink', { body: req.body, req });
        if (r?.status === 200) return res.json(r.data);
    }
    res.status(502).json({ error: 'Déconnexion impossible pour le moment. Réessaie dans un instant.' });
}
