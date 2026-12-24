/** Auto-diagnostic de Ghost : état des modèles, mémoire, sessions, erreurs récentes, et pistes de correction. */
import { stats, resetModels } from './ghost-models.js';
import { healthStats } from './ghost-health.js';

export function report(extra = {}) {
    const m = stats(), mem = process.memoryUsage(), limit = Number(process.env.MEM_LIMIT_MB || 512) * 1048576;
    const health = healthStats(), hints = [];
    if (health.retard_boucle_ms.p95 > 800) hints.push(`Le serveur est étranglé : la boucle principale prend jusqu'à ${health.retard_boucle_ms.p95} ms de retard. Cela coupe les connexions WhatsApp ; allège la charge ou passe à un plan plus puissant.`);
    if (Object.values(health.fermetures_derniere_heure).reduce((a, b) => a + b, 0) > 12) hints.push('Beaucoup de fermetures de sessions cette dernière heure : voir le détail par code ci-dessous.');
    if (m.models.some(x => x.retire)) hints.push('Un modèle a été retiré par Groq : retire la variable GROQ_MODEL ou mets openai/gpt-oss-120b.');
    if (m.models.length && m.models.every(x => x.attente_s > 0 || x.retire)) hints.push('Tous les modèles sont en attente : quota saturé. Passe au plan Developer de Groq (GHOST_GROQ_PLAN=developer) ou réduis l’usage.');
    if (m.models.some(x => Number(x.jour.split('/')[0]) > m.limits.tpd * 0.8)) hints.push('Un modèle a consommé plus de 80 % de son quota du jour.');
    if (mem.rss > limit * 0.85) hints.push('Mémoire à plus de 85 % : réduis MAX_TENANTS ou passe à un plan avec plus de RAM.');
    const errs = m.erreurs_recentes.map(e => e.message).join(' ');
    if (/ECONNRESET|ETIMEDOUT|fetch failed/i.test(errs)) hints.push('Erreurs réseau récentes : service externe injoignable, souvent temporaire.');
    if (/401|invalid api key/i.test(errs)) hints.push('Clé Groq refusée : vérifie GROQ_API_KEY.');
    if (!hints.length) hints.push('Rien d’anormal détecté.');
    return { version: process.env.npm_package_version || '', demarre_depuis_min: Math.round(process.uptime() / 60), memoire: `${Math.round(mem.rss / 1048576)} Mo sur ${Math.round(limit / 1048576)}`, ...extra, plan_groq: m.plan, modeles: m.models, sante: health, utilisateurs_assignes: m.utilisateurs_assignes, erreurs_recentes: m.erreurs_recentes, pistes: hints };
}
export function format(r) {
    const lines = [`*Diagnostic Ghost*`, `Mémoire : ${r.memoire} · en ligne depuis ${r.demarre_depuis_min} min`, ...(r.sessions != null ? [`Sessions publiques : ${r.sessions}`] : []), `Plan Groq : ${r.plan_groq}`, '', '*Modèles*'];
    for (const m of r.modeles) lines.push(`${m.id} : ${m.jour} tokens/jour, ${m.minute} cette minute, ${m.ok} ok, ${m.echecs} échecs${m.attente_s ? `, attente ${m.attente_s}s` : ''}${m.retire ? ', RETIRÉ' : ''}`);
    if (!r.modeles.length) lines.push('Aucun appel pour le moment.');
    lines.push(`Retard boucle : p95 ${r.sante.retard_boucle_ms.p95} ms, max ${r.sante.retard_boucle_ms.max} ms · Fermetures (1 h) : ${Object.entries(r.sante.fermetures_derniere_heure).map(([c, n]) => `${c}×${n}`).join(', ') || 'aucune'}`);
    if (r.erreurs_recentes.length) lines.push('', '*Dernières erreurs*', ...r.erreurs_recentes.slice(-5).map(e => `${new Date(e.t).toISOString().slice(11, 19)} ${e.kind} : ${e.message}`));
    lines.push('', '*Pistes*', ...r.pistes.map(p => `- ${p}`));
    return lines.join('\n');
}
export const reset = () => { resetModels(); return 'Modèles réinitialisés : liste et délais d’attente remis à zéro.'; };
