import fs from 'node:fs';
import path from 'node:path';

const envFile = path.resolve('.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*(GHOST_LOCAL_API_URL|GHOST_LOCAL_BASE_URL)\s*=\s*(.*?)\s*$/);
    if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
  }
}
const endpoint = process.env.GHOST_LOCAL_API_URL || 'http://127.0.0.1:8080/v1/chat/completions';
const base = (process.env.GHOST_LOCAL_BASE_URL || endpoint.replace(/\/v1\/chat\/completions\/?$/, '')).replace(/\/$/, '');
const health = await fetch(`${base}/health`, { signal: AbortSignal.timeout(5000) });
if (!health.ok) throw new Error(`llama-server /health: HTTP ${health.status}`);
const response = await fetch(`${base}/v1/chat/completions`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  signal: AbortSignal.timeout(120000),
  body: JSON.stringify({
    model: 'ghost-local',
    messages: [
      { role: 'system', content: 'Réponds uniquement avec un objet JSON valide contenant action, reply et tool_calls.' },
      { role: 'user', content: 'Dis bonjour en français.' }
    ],
    temperature: 0.2,
    max_tokens: 96,
    response_format: { type: 'json_object' },
    stream: false
  })
});
if (!response.ok) throw new Error(`llama-server chat: HTTP ${response.status}`);
const data = await response.json();
const content = data?.choices?.[0]?.message?.content;
if (typeof content !== 'string' || !content.trim()) throw new Error('Réponse vide du modèle.');
let parsed;
try { parsed = JSON.parse(content); } catch { throw new Error(`Le modèle n’a pas renvoyé du JSON valide : ${content.slice(0, 240)}`); }
if (!['reply', 'ignore', 'tool_call'].includes(parsed.action) || typeof parsed.reply !== 'string' || !Array.isArray(parsed.tool_calls)) {
  throw new Error('Schéma de décision Ghost incomplet.');
}
console.log('Moteur local : OK');
console.log('Réponse JSON : OK');
console.log(`Action du modèle : ${parsed.action}`);
