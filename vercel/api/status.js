import { servers, call } from './_r.js';

export default async function handler(req, res) {
    const path = '/api/status?id=' + encodeURIComponent(String(req.query.id || ''));
    const home = String(req.query.s || '');
    const first = servers()[home] ? await call(home, path) : null;
    if (first && first.data.status !== 'none') return res.json({ ...first.data, s: home });
    const others = await Promise.all(Object.keys(servers()).filter(s => s !== home).map(async s => ({ s, r: await call(s, path) })));
    const found = others.find(x => x.r && !['none', 'restoring'].includes(x.r.data.status));
    if (found) return res.json({ ...found.r.data, s: found.s });
    // Un serveur injoignable ne veut pas dire "session perdue" : la page garde la clé et patiente.
    const unsure = (servers()[home] && !first) || others.some(x => x.r?.data.status === 'restoring');
    res.json({ status: unsure ? 'restoring' : 'none' });
}
