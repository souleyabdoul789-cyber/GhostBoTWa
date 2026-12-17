/** Détecte Ghost comme nom autonome, sans tenir compte de la casse. */
function normalizeText(value) {
    return String(value || '').normalize('NFKC').trim();
}

export function containsGhostName(value) {
    const text = normalizeText(value);
    return /(^|[^\p{L}\p{N}_])@?ghost([^\p{L}\p{N}_]|$)/iu.test(text);
}
