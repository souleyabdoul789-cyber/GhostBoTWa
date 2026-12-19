/** Qui parle, à qui, de quoi : résumé de la discussion récente d'un groupe, sans appel à l'IA. */
const STOP = new Set('alors aussi avec avoir cette comme dans donc elle encore faire leur mais moi nous pour plus quand sont tout tous tres vous votre voila voir veux suis etre sera peux fait bien chez cela autre apres avant depuis entre sans sous vers rien ghost cela mais bien tout plus pour dans avec donc quoi quel quelle trop faut vais etes cest sont ceux comment pourquoi'.split(' '));

export function groupContext(history, currentId = '') {
    const people = new Map(), words = new Map(), ids = [];
    for (const h of history.slice(-40)) {
        if (h.role !== 'user') continue;
        const m = String(h.content).match(/^\[(.+?) \| (.+?)\] ([\s\S]*)$/);
        if (!m) continue;
        const [, name, id, text] = m;
        const p = people.get(name) || { n: 0, last: '' };
        p.n++; p.last = text.replace(/\s+/g, ' ').slice(0, 80); people.set(name, p);
        if (id !== currentId && !ids.includes(id)) ids.push(id);
        for (const w of new Set(text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z]{4,}/g) || [])) {
            if (STOP.has(w)) continue;
            if (!words.has(w)) words.set(w, new Set());
            words.get(w).add(name);
        }
    }
    if (!people.size) return { text: '', ids: [] };
    const who = [...people].sort((a, b) => b[1].n - a[1].n).slice(0, 6).map(([n, p]) => `${n} (${p.n} msg, dernier : « ${p.last} »)`);
    const topics = [...words].filter(([, s]) => s.size >= 2).sort((a, b) => b[1].size - a[1].size).slice(0, 5).map(([w, s]) => `${w} : ${[...s].slice(0, 4).join(', ')}`);
    return { text: `Participants récents du groupe : ${who.join(' ; ')}.${topics.length ? ` Sujets abordés par plusieurs personnes : ${topics.join(' ; ')}.` : ''} Réponds en tenant compte de qui parle et de ce dont le groupe discute.`, ids: ids.slice(0, 4) };
}
