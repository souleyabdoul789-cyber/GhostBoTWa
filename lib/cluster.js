/** Grappe de serveurs : chaque session n'appartient qu'à un serveur à la fois. Inactif sans SERVER_ID + POSTGRES_URL. */
import pg from 'pg';

const env = process.env;
// Reconnu tout seul sur Render et Railway : aucune variable à ajouter.
export const SERVER_ID = env.SERVER_ID || (env.RENDER ? 'render' : env.RAILWAY_SERVICE_ID || env.RAILWAY_ENVIRONMENT ? 'railway' : '');
// Seuls les serveurs principaux reprennent les anciennes sessions encore sans propriétaire.
export const primary = ['railway', 'render'].includes(SERVER_ID) || !['wispbyte', 'bothosting'].includes(SERVER_ID);
export const clustered = Boolean(SERVER_ID && process.env.POSTGRES_URL);
const DEAD = `interval '${Number(process.env.CLUSTER_DEAD_MINUTES || 10)} minutes'`;
let pool, ready;

async function q(text, params) {
    if (!pool) { pool = new pg.Pool({ connectionString: process.env.POSTGRES_URL, max: 3, connectionTimeoutMillis: 15000, query_timeout: 20000, idleTimeoutMillis: 10000, keepAlive: true }); pool.on('error', e => console.warn('[Cluster]', e.message)); }
    ready ||= pool.query(`CREATE TABLE IF NOT EXISTS ghost_servers(id text PRIMARY KEY, seen timestamptz NOT NULL);
        CREATE TABLE IF NOT EXISTS ghost_owners(id text PRIMARY KEY, server text NOT NULL)`).catch(e => { ready = null; throw e; });
    await ready;
    return pool.query(text, params);
}

export const heartbeat = () => q('INSERT INTO ghost_servers VALUES($1, now()) ON CONFLICT (id) DO UPDATE SET seen = now()', [SERVER_ID]);

/** Prise atomique : réussit si la session est libre, déjà à nous, ou si son serveur ne donne plus signe de vie. */
export async function claim(id) {
    if (!clustered) return true;
    const r = await q(`INSERT INTO ghost_owners AS o VALUES($1, $2) ON CONFLICT (id) DO UPDATE SET server = $2
        WHERE o.server = $2 OR NOT EXISTS (SELECT 1 FROM ghost_servers s WHERE s.id = o.server AND s.seen > now() - ${DEAD}) RETURNING server`, [id, SERVER_ID]);
    return r.rowCount === 1;
}
export const ownerOf = async id => (await q('SELECT server FROM ghost_owners WHERE id = $1', [id])).rows[0]?.server;
export const release = id => clustered ? q('DELETE FROM ghost_owners WHERE id = $1 AND server = $2', [id, SERVER_ID]) : null;
export const allIds = async () => clustered ? (await q('SELECT id FROM ghost_owners')).rows.map(r => r.id) : [];
export const orphans = async () => (await q(`SELECT id FROM ghost_owners o WHERE server <> $1 AND NOT EXISTS
    (SELECT 1 FROM ghost_servers s WHERE s.id = o.server AND s.seen > now() - ${DEAD})`, [SERVER_ID])).rows.map(r => r.id);

// Fichiers de session lus et écrits par paquets : une session peut en compter plus de 15 000.
export async function loadFiles(id) {
    const r = await q('SELECT key, value FROM settings WHERE chat_id = $1', ['tfile:' + id]);
    return new Map(r.rows.map(x => [x.key, JSON.parse(x.value)]));
}
export async function saveFiles(id, entries) {
    for (let i = 0; i < entries.length; i += 500) {
        const part = entries.slice(i, i + 500);
        await q(`INSERT INTO settings(chat_id, key, value, ts) SELECT $1, k, v, $4 FROM unnest($2::text[], $3::text[]) AS u(k, v)
            ON CONFLICT (chat_id, key) DO UPDATE SET value = excluded.value, ts = excluded.ts`,
        ['tfile:' + id, part.map(e => e[0]), part.map(e => JSON.stringify(e[1])), Date.now()]);
    }
}

export const listSettings = async chat => (await q("SELECT key, value FROM settings WHERE chat_id = $1 AND value <> 'null'", [chat])).rows.map(r => [r.key, JSON.parse(r.value)]);
