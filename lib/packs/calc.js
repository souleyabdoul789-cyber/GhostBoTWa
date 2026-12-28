// Commandes calculées sur place (aucune IA, réponse instantanée).
const nums = s => (String(s).replace(/,/g, '.').match(/-?\d+(\.\d+)?/g) || []).map(Number);
const f = n => Number.isFinite(n) ? String(Math.round(n * 1e6) / 1e6) : null;
const words = s => s.trim().split(/\s+/).filter(Boolean);
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const shift = (s, k) => s.replace(/[a-z]/gi, c => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + k + 26) % 26 + b); });

export const TEXT = {
    majuscules: s => s.toUpperCase(), minuscules: s => s.toLowerCase(), capitaliser: s => s.toLowerCase().replace(/(^|\s)\p{L}/gu, c => c.toUpperCase()),
    inverser: s => [...s].reverse().join(''), inversermots: s => words(s).reverse().join(' '), compter: s => `${[...s].length} caractères, ${words(s).length} mots`,
    voyelles: s => `${(plain(s).match(/[aeiouy]/gi) || []).length} voyelles`, consonnes: s => `${(plain(s).match(/[bcdfghjklmnpqrstvwxz]/gi) || []).length} consonnes`,
    sansaccents: plain, sansespaces: s => s.replace(/\s+/g, ''), espacer: s => [...s].join(' '), slug: s => plain(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    camelcase: s => words(plain(s).toLowerCase()).map((w, i) => i ? w[0].toUpperCase() + w.slice(1) : w).join(''), snakecase: s => words(plain(s).toLowerCase()).join('_'),
    alterner: s => [...s].map((c, i) => i % 2 ? c.toLowerCase() : c.toUpperCase()).join(''), trimots: s => words(s).sort((a, b) => a.localeCompare(b, 'fr')).join('\n'),
    uniques: s => [...new Set(words(s))].join(' '), melanger: s => words(s).map(w => [Math.random(), w]).sort((a, b) => a[0] - b[0]).map(x => x[1]).join(' '),
    base64enc: s => Buffer.from(s).toString('base64'), base64dec: s => Buffer.from(s, 'base64').toString(), hexenc: s => Buffer.from(s).toString('hex'), hexdec: s => Buffer.from(s.replace(/\s/g, ''), 'hex').toString(),
    binenc: s => [...Buffer.from(s)].map(b => b.toString(2).padStart(8, '0')).join(' '), bindec: s => Buffer.from(words(s).map(b => parseInt(b, 2))).toString(),
    urlenc: s => encodeURIComponent(s), urldec: s => decodeURIComponent(s), rot13: s => shift(s, 13), cesar: s => shift(s, 3), decesar: s => shift(s, -3),
    morseenc: s => [...plain(s).toLowerCase()].map(c => c === ' ' ? '/' : MORSE[c] || '').filter(Boolean).join(' '),
    morsedec: s => words(s).map(m => m === '/' ? ' ' : Object.keys(MORSE).find(k => MORSE[k] === m) || '?').join(''),
    palindrome: s => { const c = plain(s).toLowerCase().replace(/[^a-z0-9]/g, ''); return c === [...c].reverse().join('') ? 'C’est un palindrome' : 'Ce n’est pas un palindrome'; },
    numeroter: s => s.split('\n').map((l, i) => `${i + 1}. ${l}`).join('\n'), acronyme: s => words(s).map(w => w[0].toUpperCase()).join('')
};
// nom : [nombres requis, description, calcul]
export const MATH = {
    carre: [1, 'Carré d’un nombre', a => a * a], cube: [1, 'Cube', a => a ** 3], racine: [1, 'Racine carrée', Math.sqrt], racinecubique: [1, 'Racine cubique', Math.cbrt],
    puissance: [2, 'Puissance a^b', (a, b) => a ** b], inverse: [1, 'Inverse 1/x', a => 1 / a], factorielle: [1, 'Factorielle', a => Number.isInteger(a) && a >= 0 && a <= 170 ? Array.from({ length: a }, (_, i) => i + 1).reduce((x, y) => x * y, 1) : NaN],
    pgcd: [2, 'Plus grand diviseur commun', gcd], ppcm: [2, 'Plus petit multiple commun', (a, b) => Math.abs(a * b) / gcd(a, b)], modulo: [2, 'Reste de la division', (a, b) => a % b],
    pourcentde: [2, 'a % de b', (a, b) => a * b / 100], partpourcent: [2, 'Quel pourcentage est a de b', (a, b) => a / b * 100], variation: [2, 'Variation en % de a vers b', (a, b) => (b - a) / a * 100],
    remise: [2, 'Prix après remise (prix, %)', (p, r) => p * (1 - r / 100)], majoration: [2, 'Prix après hausse (prix, %)', (p, r) => p * (1 + r / 100)], tva: [2, 'Prix TTC (HT, taux)', (p, t) => p * (1 + t / 100)], horstaxe: [2, 'Prix HT (TTC, taux)', (p, t) => p / (1 + t / 100)],
    pourboire: [2, 'Pourboire (montant, %)', (m, p) => m * p / 100], partager: [2, 'Part par personne (montant, personnes)', (m, n) => m / n], marge: [2, 'Marge en % (coût, prix)', (c, p) => (p - c) / p * 100], benefice: [2, 'Bénéfice (coût, prix)', (c, p) => p - c],
    interetsimple: [3, 'Intérêt simple (capital, %, années)', (c, t, a) => c * t / 100 * a], interetcompose: [3, 'Capital composé (capital, %, années)', (c, t, a) => c * (1 + t / 100) ** a],
    airecarre: [1, 'Aire d’un carré', c => c * c], airerectangle: [2, 'Aire d’un rectangle', (a, b) => a * b], airetriangle: [2, 'Aire d’un triangle (base, hauteur)', (b, h) => b * h / 2], airecercle: [1, 'Aire d’un cercle (rayon)', r => Math.PI * r * r], airetrapeze: [3, 'Aire d’un trapèze (B, b, h)', (B, b, h) => (B + b) * h / 2],
    perimetrerectangle: [2, 'Périmètre d’un rectangle', (a, b) => 2 * (a + b)], circonference: [1, 'Circonférence (rayon)', r => 2 * Math.PI * r], hypotenuse: [2, 'Hypoténuse', Math.hypot],
    volumecube: [1, 'Volume d’un cube', c => c ** 3], volumepave: [3, 'Volume d’un pavé', (a, b, c) => a * b * c], volumesphere: [1, 'Volume d’une sphère (rayon)', r => 4 / 3 * Math.PI * r ** 3], volumecylindre: [2, 'Volume d’un cylindre (rayon, hauteur)', (r, h) => Math.PI * r * r * h], volumecone: [2, 'Volume d’un cône (rayon, hauteur)', (r, h) => Math.PI * r * r * h / 3],
    vitesse: [2, 'Vitesse (distance, temps)', (d, t) => d / t], distancekm: [2, 'Distance (vitesse, temps)', (v, t) => v * t], duree: [2, 'Durée (distance, vitesse)', (d, v) => d / v], densite: [2, 'Masse volumique (masse, volume)', (m, v) => m / v],
    tensionohm: [2, 'Tension U=RI', (r, i) => r * i], courantohm: [2, 'Courant I=U/R', (u, r) => u / r], puissancew: [2, 'Puissance P=UI', (u, i) => u * i], energiekwh: [2, 'Énergie en kWh (watts, heures)', (w, h) => w * h / 1000]
};
// facteur vers l’unité de base de chaque grandeur
export const UNITS = [
    { km: 1000, m: 1, cm: .01, mm: .001, mi: 1609.344, ft: .3048, inch: .0254, yd: .9144, nmi: 1852 },
    { kg: 1, g: .001, mg: 1e-6, tonne: 1000, lb: .45359237, oz: .028349523 },
    { l: 1, ml: .001, cl: .01, m3: 1000, gal: 3.785411784, pinte: .473176473 },
    { kmh: 1 / 3.6, ms: 1, mph: .44704, noeud: .514444 },
    { sec: 1, min: 60, h: 3600, jour: 86400, semaine: 604800, annee: 31557600 },
    { octet: 1, ko: 1024, mo: 1048576, go: 1073741824, to: 1099511627776 },
    { m2: 1, km2: 1e6, ha: 1e4, are: 100, acre: 4046.8564224, ft2: .09290304 },
    { pa: 1, kpa: 1000, bar: 1e5, atm: 101325, psi: 6894.757 },
    { joule: 1, kj: 1000, cal: 4.184, kcal: 4184, wh: 3600 }
];
export { nums, f };
