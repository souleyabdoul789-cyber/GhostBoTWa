/** Extrait « verbe + commande + arguments » d'un ordre en français courant. */
const ORDER = /^(?:(?:vas[- ]y|allez|stp|svp|s'il te pla[iî]t|peux[- ]tu|tu peux|est[- ]ce que tu peux|je veux que tu)[\s,]+)*(?:lancer|lance|utiliser|utilise|ex[eé]cuter|ex[eé]cute|appeler|appelle|ouvrir|ouvre|activer|active|d[eé]marrer|d[eé]marre|run|launch|use)(?:[- ]moi)?\s+(?:(?:la|le|les|un|une)\s+|l')?(?:commande\s+|plugin\s+)?\.?([a-z0-9_-]+)(?:\s+([\s\S]+))?$/i;

export function parseOrder(text) {
    const clean = String(text || '').replace(/[’]/g, "'")
        .replace(/@\d+/g, ' ')
        .replace(/(^|[\s,])@?ghost(?=$|[\s,:!?.])[\s,:!]*/gi, '$1')
        .replace(/\s+(stp|svp|s'il te pla[iî]t)\s*[?!.]*$/i, '')
        .replace(/\s*[?!.]+$/, '')
        .trim();
    const match = clean.match(ORDER);
    return match ? { name: match[1].toLowerCase(), input: match[2] || '' } : null;
}
