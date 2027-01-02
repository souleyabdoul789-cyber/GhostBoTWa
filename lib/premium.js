/** Premium : forfaits, paiement SasPay (page hébergée) et activation après vérification auprès de SasPay. */
import store from './lightweight_store.js';
import { ADMINS, refresh as refreshAccess } from './ghost-bridge.js';
import * as cluster from './cluster.js';
import { COUNTRIES, GLOBAL } from './networks.js';

export const SITE = 'https://ghost-join-ghostbotwa.vercel.app';
export const isBirthday = () => new Intl.DateTimeFormat('fr-CA', { timeZone: 'Africa/Niamey', month: '2-digit', day: '2-digit' }).format(new Date()).replace('/', '-').endsWith('01-01');
export const plans = () => ({
    mois: { label: 'Mensuel', days: 30, price: isBirthday() ? 400 : 500, normal: 500 },
    an: { label: 'Annuel', days: 365, price: isBirthday() ? 4000 : 5000, normal: 5000 }
});
export const countryOf = number => COUNTRIES.find(c => String(number).startsWith(String(c.dial)))?.code || '';

export const PREMIUM_MESSAGE = 'Commande *Premium*. Écris *!premium* pour voir les forfaits.';
export const untilOf = async n => (await store.getSetting('premium', n))?.until || 0;
export async function isPremiumNumber(number) {
    if (ADMINS.includes(number)) return true;
    try { return (await untilOf(number)) > Date.now(); } catch { return false; }
}
export async function isPremium(sock) {
    return isPremiumNumber(String(sock?.user?.id || '').split(':')[0].split('@')[0]);
}

// ---------- SasPay ----------
export const secret = async () => process.env.SASPAY_SECRET_KEY || (await store.getSetting('saspay', 'key')) || '';
async function saspay(path, body, headers = {}) {
    const key = await secret();
    if (!key) throw new Error('paiement non configuré');
    const base = key.startsWith('sk_test_') ? 'https://sandbox-api.saspay.me/api/v1' : 'https://api.saspay.me/api/v1';
    const r = await fetch(base + path, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), signal: AbortSignal.timeout(20000),
        headers: { 'content-type': 'application/json', authorization: `Bearer ${key}`, ...headers } });
    const json = await r.json().catch(() => ({}));
    if (!r.ok || json.success === false) throw new Error(`SasPay ${r.status} ${JSON.stringify(json.error || json).slice(0, 200)}`);
    return json.data || json;
}
/** Paiement direct (softpay) : demande poussée sur le téléphone, ou page de l'opérateur quand il l'impose (checkout_url). */
export async function pay({ number, planId, network, phone, otp, intent }) {
    const plan = plans()[planId];
    const global = GLOBAL.some(g => g.code === network);
    const country = COUNTRIES.find(c => c.methods.some(m => m.code === network && !m.off));
    if (!plan || (!global && !country)) throw new Error('choix invalide');
    const data = await saspay('/payments/softpay/', {
        amount: plan.price.toFixed(2), currency: 'XOF', country: country?.code || 'XX', network, description: `Ghost Premium ${plan.label} +${number}`,
        customer: { email: `${number}@client.ghost-join-ghostbotwa.vercel.app`, first_name: 'Client', last_name: number, phone: `+${phone}` },
        metadata: { number, plan: planId }, return_url: `${SITE}/premium?merci=1`, ...(otp ? { otp } : {})
    }, /^[\w-]{8,64}$/.test(intent || '') ? { 'Idempotency-Key': intent } : {});
    await store.saveSetting('pending', data.id, { number, plan: planId, days: plan.days, at: Date.now() });
    return { id: data.id, url: data.checkout_url || '', instructions: data.instructions || '' };
}
export const confirmOtp = async (id, otp) => {
    if (!(await store.getSetting('pending', id))) throw new Error('paiement inconnu');
    return saspay(`/payments/${encodeURIComponent(id)}/confirm-otp/`, { otp });
};
/** Revérifie l'état auprès de SasPay (jamais auprès du navigateur) et active une seule fois. */
export async function settle(id, notify) {
    const p = await store.getSetting('pending', id);
    if (!p) return (await store.getSetting('paid', id)) ? 'SUCCESS' : 'UNKNOWN';
    const { status } = await saspay(`/payments/${encodeURIComponent(id)}/verify/`);
    if (status === 'SUCCESS') {
        const old = (await store.getSetting('premium', p.number)) || { until: 0, ids: [] };
        if (!old.ids.includes(id)) {
            const until = Math.max(Date.now(), old.until) + p.days * 86400000;
            await store.saveSetting('premium', p.number, { until, ids: [...old.ids, id].slice(-30) });
            await refreshAccess(true);      // le terminal s'ouvre tout de suite
            notify?.(p.number, until);
        }
        await store.saveSetting('paid', id, { number: p.number, at: Date.now() });
    }
    if (status === 'SUCCESS' || Date.now() - p.at > 48 * 3600000) await store.saveSetting('pending', id, null);
    return status || 'PENDING';
}

// ---------- routes et surveillance ----------
const hits = new Map();
const busy = (key, max) => { const now = Date.now(), l = (hits.get(key) || []).filter(t => now - t < 3600000); l.push(now); hits.set(key, l); if (hits.size > 5000) hits.clear(); return l.length > max; };
export function mountPremium(app, express, sockOf) {
    const notify = (number, until) => sockOf(number)?.sendMessage(`${number}@s.whatsapp.net`, { text: `Paiement confirmé. *Ghost Premium* est actif jusqu’au ${new Date(until).toLocaleDateString('fr-FR')}.` }).catch(() => {});
    const who = req => req.get('x-client-ip') || req.ip, json = express.json({ limit: '10kb' });
    app.get('/api/pay/info', async (req, res) => { try { res.json({ ready: Boolean(await secret()), birthday: isBirthday(), plans: plans(), countries: COUNTRIES, global: GLOBAL }); } catch { res.status(503).json({ ready: false }); } });
    app.post('/api/pay/checkout', json, async (req, res) => {
        const b = req.body || {}, digits = v => String(v || '').replace(/\D/g, ''), number = digits(b.number), phone = digits(b.phone) || number;
        if (number.length < 10 || number.length > 15 || phone.length < 8 || phone.length > 15) return res.status(400).json({ error: 'Numéro invalide : ajoute l’indicatif du pays.' });
        if (busy('pay:' + who(req), 15) || busy('to:' + phone, 6)) return res.status(429).json({ error: 'Trop de demandes, réessaie plus tard.' });
        try { res.json(await pay({ number, phone, planId: String(b.plan), network: String(b.network), otp: digits(b.otp), intent: String(b.intent || '') })); }
        catch (e) { console.warn('[Premium]', e.message); res.status(502).json({ error: /otp_missing/.test(e.message) ? 'Ce réseau demande d’abord un code : suis la consigne affichée.' : 'Paiement refusé ou indisponible. Vérifie le numéro et le moyen choisi.' }); }
    });
    app.post('/api/pay/otp', json, async (req, res) => {
        try { await confirmOtp(String(req.body?.id || ''), String(req.body?.otp || '').replace(/\D/g, '')); res.json({ ok: true }); }
        catch { res.status(400).json({ error: 'Code refusé, vérifie et réessaie.' }); }
    });
    app.get('/api/pay/status', async (req, res) => { try { res.json({ status: await settle(String(req.query.id || '').slice(0, 64), notify) }); } catch { res.json({ status: 'PENDING' }); } });
    // Vœux : rien n'est affiché sans l'accord du propriétaire.
    app.get('/api/pay/wishes', async (req, res) => { try { const all = await cluster.listSettings('wishes'); res.json({ count: all.length, wishes: all.filter(([, w]) => w.ok).slice(-40).map(([, w]) => ({ name: w.name, text: w.text })) }); } catch { res.json({ count: 0, wishes: [] }); } });
    app.post('/api/pay/wishes', json, async (req, res) => {
        const clean = (v, n) => String(v || '').replace(/[<>\u0000-\u001f]/g, ' ').trim().slice(0, n);
        const name = clean(req.body?.name, 30), text = clean(req.body?.text, 200);
        if (!name || !text) return res.status(400).json({ error: 'Écris ton nom et ton message.' });
        if (busy('wish:' + who(req), 3)) return res.status(429).json({ error: 'Merci, tes vœux sont déjà bien reçus.' });
        await store.saveSetting('wishes', String(Date.now()), { name, text, ok: false }); res.json({ ok: true });
    });
    setInterval(async () => {
        try { if (!cluster.clustered || !(await secret())) return; for (const [id, p] of await cluster.listSettings('pending')) if (sockOf(p.number)) await settle(id, notify); }
        catch (e) { console.warn('[Premium] suivi :', e.message); }
    }, 45000).unref();
}
