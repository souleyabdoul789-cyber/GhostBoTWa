import { attachAntiBug } from './anti-bug.js';
/** Protections communes à toutes les connexions WhatsApp : cache des groupes, envois espacés avec reprise sur rate-overlimit. */
const sleep = ms => new Promise(r => setTimeout(r, ms));

export function attachSocketGuards(sock, number, isPremium) {
    if (sock.__guarded) return sock;
    sock.__guarded = true;
    // 1) métadonnées de groupe : une requête à WhatsApp au plus toutes les 10 minutes par groupe
    const cache = new Map(), inflight = new Map(), original = sock.groupMetadata.bind(sock);
    sock.groupMetadata = jid => {
        const hit = cache.get(jid);
        if (hit && Date.now() - hit.t < 600000) return Promise.resolve(hit.v);
        if (inflight.has(jid)) return inflight.get(jid);
        const p = original(jid).then(v => { cache.set(jid, { t: Date.now(), v }); return v; }).finally(() => inflight.delete(jid));
        inflight.set(jid, p);
        return p;
    };
    sock.ev.on('groups.update', ups => { for (const u of ups || []) cache.delete(u.id); });
    sock.ev.on('group-participants.update', u => cache.delete(u?.id));
    if (number && isPremium) attachAntiBug(sock, number, isPremium);
    // 2) envois : file d'attente par connexion, 450 ms entre deux envois, reprise si WhatsApp répond rate-overlimit
    const send = sock.sendMessage.bind(sock);
    let chain = Promise.resolve();
    sock.sendMessage = (jid, content, options) => {
        const run = async () => {
            for (let i = 0; ; i++) {
                try { const r = await send(jid, content, options); await sleep(450); return r; }
                catch (e) { if (/rate-overlimit/i.test(String(e?.message)) && i < 2) { await sleep(3000 * (i + 1)); continue; } throw e; }
            }
        };
        const p = chain.then(run, run);
        chain = p.catch(() => {});
        return p;
    };
    return sock;
}
