/** Empêche la bibliothèque de chiffrement d'écrire des sessions entières (clés privées comprises) dans les journaux. */
const NOISE = /^(Closing|Opening|Removing|Migrating)\s+(open |old closed |stale open )?session|^Session already (closed|open)|^Closing open session/i;
for (const m of ['log', 'info', 'warn']) {
    const original = console[m].bind(console);
    console[m] = (...args) => { if (typeof args[0] === 'string' && NOISE.test(args[0])) return; original(...args); };
}
