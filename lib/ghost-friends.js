import path from 'path';
import { persisted } from './ghost-persist.js';

const P = persisted('friends', {}, path.join(process.cwd(), 'data', 'ghost-friends.json'));
const clean = s => s.replace(/[.!?]+$/, '').trim();

export function learn(friend, text) {
    const nick = text.match(/appelle[- ]moi\s+([\p{L}\p{N} _-]{2,30})/iu);
    if (nick) friend.nickname = nick[1].trim();
    const like = text.match(/\b(?:j'aime|j'adore|je kiffe)\s+([^.!?,;\n]{2,60})/i);
    if (like && !/\bpas\b/i.test(like[1])) friend.likes = [...new Set([...(friend.likes || []), clean(like[1])])].slice(-8);
    const city = text.match(/\b(?:j'habite|je vis)\s+(?:à|a|au|en|dans|de)?\s*([\p{L}' -]{2,40})/iu);
    if (city) friend.city = clean(city[1]);
    const age = text.match(/\bj'ai\s+(\d{1,2})\s+ans\b/i);
    if (age) friend.age = Number(age[1]);
    const birthday = text.match(/\bmon anniversaire (?:est|c'est)(?: le)?\s+([^.!?\n]{3,30})/i);
    if (birthday) friend.birthday = clean(birthday[1]);
    const note = text.match(/\b(?:retiens|souviens[- ]toi|n'oublie pas)\s+que\s+([^\n]{3,200})/i);
    if (note) friend.notes = [...new Set([...(friend.notes || []), clean(note[1])])].slice(-10);
}

const profile = f => {
    if (!f) return '';
    const bits = [`Tu parles à ${f.nickname || f.name}, connu depuis le ${f.since}, ${f.count} messages.`];
    if (f.likes?.length) bits.push(`Aime : ${f.likes.join(', ')}.`);
    if (f.city) bits.push(`Habite : ${f.city}.`);
    if (f.age) bits.push(`${f.age} ans.`);
    if (f.birthday) bits.push(`Anniversaire : ${f.birthday}.`);
    if (f.notes?.length) bits.push(`À retenir : ${f.notes.join(' ; ')}.`);
    if (f.events?.length) bits.push(`Souvenirs partagés : ${f.events.slice(-3).map(e => `${e.text} (${new Date(e.t).toISOString().slice(0, 10)})`).join(' ; ')}.`);
    return bits.join(' ');
};

/** Met à jour la fiche d'un ami et renvoie son résumé. allowed=false efface la fiche. */
export async function meet(id, name, text, { allowed = true, direct = false } = {}) {
    await P.ready;
    const all = P.get();
    if (!allowed) { delete all[id]; P.save(); return ''; }
    const friend = all[id] = all[id] || { since: new Date().toISOString().slice(0, 10), count: 0 };
    friend.name = name; friend.count++; friend.last = Date.now();
    if (direct) learn(friend, text.replace(/[’]/g, "'"));
    P.save();
    return profile(friend);
}
export const profileOf = id => profile(P.get()[id]);
export function addEvent(id, text) {
    const f = P.get()[id];
    if (!f) return;
    const text1 = String(text).slice(0, 120);
    if ((f.events || []).some(e => e.text === text1 && Date.now() - e.t < 3600000)) return;
    f.events = [...(f.events || []), { t: Date.now(), text: String(text).slice(0, 120) }].slice(-8);
    P.save();
}
