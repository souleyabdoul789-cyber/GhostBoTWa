// SERVERS="render=https://...,railway=https://..."  CLUSTER_KEY=même valeur que sur les serveurs
export const servers = () => Object.fromEntries(String(process.env.SERVERS || '').split(',').map(x => x.trim()).filter(Boolean)
    .map(x => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1).replace(/\/+$/, '')]; }));

export async function call(id, path, { body, req, timeout = 8000 } = {}) {
    try {
        const r = await fetch(servers()[id] + path, {
            method: body ? 'POST' : 'GET', body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(timeout),
            headers: { 'content-type': 'application/json', 'x-cluster-key': process.env.CLUSTER_KEY || '', 'x-client-ip': String(req?.headers['x-forwarded-for'] || '').split(',')[0].trim() }
        });
        return { status: r.status, data: await r.json() };
    } catch { return null; }
}
