import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs/promises';
import { getBrainConfig, buildBrainRequest } from '../lib/ghost-brain-config.js';
import { createLongMemoryStore, parseMemoryCommand, isSensitiveMemoryFact } from '../lib/ghost-long-memory.js';
import { createTaskStore } from '../lib/ghost-task-store.js';
import { normalizeBrainDecision } from '../lib/ghost-decision.js';
import { createHistoryLogger, hashIdentity } from '../lib/ghost-history.js';
import { buildAgentToolDefinitions, listAgentPlugins, searchAgentPlugins, resolveAgentPlugin, splitCommandInput, buildAgentManual } from '../lib/ghost-tool-registry.js';
import commandHandler from '../lib/commandHandler.js';

const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'ghost-local-test-'));
try {
  const config = getBrainConfig({ GHOST_BRAIN_MODE: 'local' });
  assert.equal(config.mode, 'local');
  assert.equal(config.url, 'http://127.0.0.1:8080/v1/chat/completions');
  const localUnitTool = { type: 'function', function: { name: 'ghost_units', description: 'Conversion d’unités', parameters: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'], additionalProperties: false } } };
  const body = buildBrainRequest({ messages: [{ role: 'system', content: 'Tu es Ghost.' }, { role: 'user', content: 'Bonjour' }], available_tools: [localUnitTool] }, config);
  assert.equal(body.response_format.type, 'json_object');
  assert.match(body.messages[0].content, /units/);
  assert.equal(getBrainConfig({ GHOST_BRAIN_MODE: 'remote', GHOST_API_URL: 'https://example.invalid/v1/chat/completions' }).url, 'https://example.invalid/v1/chat/completions');
  const groq = getBrainConfig({ GROQ_API_KEY: 'test-only' });
  assert.equal(groq.mode, 'groq');
  assert.equal(groq.url, 'https://api.groq.com/openai/v1/chat/completions');
  assert.equal(groq.model, 'openai/gpt-oss-20b');
  const groqBody = buildBrainRequest({ messages: [{ role: 'system', content: 'Tu es Ghost.' }, { role: 'user', content: 'Salut' }], available_tools: [localUnitTool], chat: { id: 'private' } }, groq);
  assert.equal(groqBody.model, 'openai/gpt-oss-20b');
  assert.equal(groqBody.tools[0].function.name, 'ghost_units');
  assert.equal(groqBody.messages.length, 2);
  assert.equal(groqBody.tools.length, 1);
  assert.equal(groqBody.tool_choice, 'auto');
  assert.equal('response_format' in groqBody, false);
  assert.equal('chat' in groqBody, false);
  const commandMap = new Map([
    ['calc', { command: 'calc', aliases: ['math', 'calculate'], handler() {}, description: 'Calculatrice avancée', usage: '.calc <expression>', category: 'utility' }],
    ['units', { command: 'units', aliases: ['convert'], handler() {}, description: 'Convertir des unités', usage: '.units <valeur> <de> <vers>', category: 'utility' }],
    ['delete', { command: 'delete', handler() {}, description: 'Supprimer un élément', category: 'owner', ownerOnly: true }],
    ['viewonce', { command: 'viewonce', aliases: ['vv'], handler() {}, description: 'Excluded command' }],
    ['safe-with-vv-alias', { command: 'safe-with-vv-alias', aliases: ['vv'], handler() {}, description: 'Must be excluded' }]
  ]);
  const nativeTools = buildAgentToolDefinitions(commandMap);
  assert.deepEqual(nativeTools.map(tool => tool.function.name), ['ghost_search_commands', 'ghost_run_command', 'ghost_help']);
  assert.equal(listAgentPlugins(commandMap).length, 3);
  assert.equal(searchAgentPlugins(commandMap, 'calcule 2+2')[0].command, 'calc');
  assert.equal(searchAgentPlugins(commandMap, 'conversion de kilometres')[0].command, 'units');
  assert.equal(resolveAgentPlugin(commandMap, new Map([['math', 'calc']]), 'math').command, 'calc');
  assert.equal(resolveAgentPlugin(commandMap, new Map([['vv', 'viewonce']]), 'vv'), null);
  assert.deepEqual(splitCommandInput('https://example.com "hello world" 12'), ['https://example.com', 'hello world', '12']);
  assert.match(buildAgentManual(commandMap), /Catalogue généré.*3 commandes/);

  // Exercise the real agent dispatch path with isolated fake handlers and a fake WhatsApp socket.
  const { executeToolCalls, handleGhostMessage } = await import('../lib/ghost-agent.js');
  commandHandler.commands.clear();
  commandHandler.aliases.clear();
  commandHandler.disabledCommands.clear();
  commandHandler.commands.set('echo-test', {
    command: 'echo-test', aliases: ['echo'], category: 'utility', description: 'Renvoyer un texte de test',
    async handler(sock, message, args, context) {
      assert.equal(context.invokedCommand, 'echo-test');
      await sock.sendMessage(context.chatId, { text: `ECHO:${args.join(' ')}` }, { quoted: message });
    }
  });
  commandHandler.aliases.set('echo', 'echo-test');
  commandHandler.commands.set('image-test', {
    command: 'image-test', category: 'utility', description: 'Envoyer une image de test',
    async handler(sock, _message, _args, context) {
      await sock.sendMessage(context.chatId, { image: Buffer.from([1, 2, 3]), caption: 'IMAGE_OK' });
    }
  });
  commandHandler.commands.set('owner-test', {
    command: 'owner-test', category: 'owner', ownerOnly: true, description: 'Action réservée au propriétaire',
    async handler(sock, _message, _args, context) { await sock.sendMessage(context.chatId, { text: 'OWNER_OK' }); }
  });
  const sent = [];
  const fakeSock = {
    user: { id: '999@s.whatsapp.net' },
    async sendMessage(chatId, content, options) { sent.push({ chatId, content, options }); return { key: { remoteJid: chatId, id: `sent-${sent.length}` } }; },
    async sendPresenceUpdate() {}
  };
  const fakeMessage = { key: { remoteJid: '123@s.whatsapp.net', participant: '123@s.whatsapp.net' }, message: { conversation: 'utilise echo' } };
  const agentState = { discoveredCommands: new Set() };
  const fakeContext = { chatId: '123@s.whatsapp.net', senderId: '123@s.whatsapp.net', isGroup: false, config: { prefixes: ['.', '/', '!', '🧬', '🧸'], ownerNumber: '123' }, agentState };
  const dispatched = await executeToolCalls(fakeSock, fakeMessage, fakeContext, [
    { id: 's1', name: 'ghost_search_commands', arguments: { query: 'echo' } },
    { id: 'r1', name: 'ghost_run_command', arguments: { command: 'echo-test', input: 'hello "world test"' } }
  ]);
  assert.equal(dispatched[0].status, 'ok');
  assert.equal(dispatched[1].status, 'ok');
  assert.equal(sent[0].content.text, 'ECHO:hello world test');
  const mediaDispatched = await executeToolCalls(fakeSock, fakeMessage, { ...fakeContext, agentState: { discoveredCommands: new Set() } }, [
    { id: 's2', name: 'ghost_search_commands', arguments: { query: 'image-test' } },
    { id: 'r2', name: 'ghost_run_command', arguments: { command: 'image-test' } }
  ]);
  assert.equal(mediaDispatched[1].status, 'ok');
  assert.deepEqual([...sent.at(-1).content.image], [1, 2, 3]);
  const ownerDispatched = await executeToolCalls(fakeSock, fakeMessage, { ...fakeContext, agentState: { discoveredCommands: new Set() } }, [
    { id: 's3', name: 'ghost_search_commands', arguments: { query: 'owner-test' } },
    { id: 'r3', name: 'ghost_run_command', arguments: { command: 'owner-test' } }
  ]);
  assert.equal(ownerDispatched[1].status, 'denied');
  const confirmDispatched = await executeToolCalls(fakeSock, fakeMessage, { ...fakeContext, senderIsOwnerOrSudo: true, agentState: { discoveredCommands: new Set() } }, [
    { id: 's4', name: 'ghost_search_commands', arguments: { query: 'owner-test' } },
    { id: 'r4', name: 'ghost_run_command', arguments: { command: 'owner-test' } }
  ]);
  assert.equal(confirmDispatched[1].status, 'confirmation_required');
  await handleGhostMessage(fakeSock, { key: fakeMessage.key, message: { conversation: 'oui' } }, { ...fakeContext, senderIsOwnerOrSudo: true });
  assert.equal(sent.at(-1).content.text, '✅ owner-test exécutée. OWNER_OK');

  assert.equal(parseMemoryCommand('Retiens que je préfère les explications courtes.').type, 'remember');
  assert.equal(parseMemoryCommand('Qu’est-ce que tu as retenu de moi ?').type, 'list');
  assert.equal(parseMemoryCommand('Oublie tout ce que tu as retenu.').type, 'forget_all');
  assert.equal(isSensitiveMemoryFact('mon mot de passe est abc'), true);
  assert.equal(isSensitiveMemoryFact('Rendez-vous le 2026-12-11.'), false);
  assert.equal(isSensitiveMemoryFact('mon numéro est +1 999 555 0123'), true);

  const memory = createLongMemoryStore({ file: path.join(temp, 'facts.json') });
  const saved = await memory.add('user-A', 'Je préfère les explications courtes.');
  assert.equal(saved.added, true);
  assert.equal((await memory.list('user-A')).length, 1);
  await assert.rejects(() => memory.add('user-A', 'Mon mot de passe est abc123'), /sensible/);
  assert.equal(await memory.forgetMatching('user-A', 'explications'), 1);
  assert.equal((await memory.list('user-A')).length, 0);

  const tasks = createTaskStore({ file: path.join(temp, 'tasks.json') });
  const task = await tasks.create('user-A', 'Réviser les mathématiques', '2026-12-11T18:00:00+01:00');
  assert.equal((await tasks.list('user-A')).length, 1);
  assert.equal((await tasks.list('user-B')).length, 0);
  const done = await tasks.complete('user-A', task.id, 'Exercices terminés et relus.');
  assert.equal(done.status, 'completed');
  assert.equal(done.verification.method, 'owner_confirmation');
  assert.equal(await tasks.cancel('user-A', task.id), true);
  assert.equal((await tasks.list('user-A')).length, 0);

  const history = createHistoryLogger({ file: path.join(temp, 'history.jsonl') });
  await history.append({ type: 'decision', senderHash: hashIdentity('user-A'), action: 'reply', replyLength: 18 });
  assert.equal((await history.recentFor('user-A')).length, 1);
  assert.equal((await history.recentFor('user-B')).length, 0);

  assert.equal(normalizeBrainDecision({ action: 'ignore' }).action, 'ignore');
  assert.equal(normalizeBrainDecision({ action: 'ignore' }).respond, false);
  const parsed = normalizeBrainDecision({ choices: [{ message: { content: '{"action":"reply","reply":"Bonjour","tool_calls":[]}' } }] });
  assert.equal(parsed.reply, 'Bonjour');
  const functionCall = normalizeBrainDecision({ choices: [{ message: { role: 'assistant', content: null, tool_calls: [{ id: 'call-1', type: 'function', function: { name: 'ghost_calc', arguments: '{"query":"2+2"}' } }] } }] });
  assert.equal(functionCall.action, 'tool_call');
  assert.equal(functionCall.toolCalls[0].id, 'call-1');
  assert.equal(functionCall.toolCalls[0].name, 'ghost_calc');
  assert.equal(functionCall.toolCalls[0].arguments.query, '2+2');
  assert.equal(functionCall.assistantMessage.tool_calls[0].id, 'call-1');
  console.log('PASS: config locale/Groq, function calling natif, recherche dynamique, exécution réelle, alias, restitution média, contrôle propriétaire, confirmation, exclusion vv, tokenizer, manuel, mémoire, confidentialité, tâches et historique.');
} finally {
  await fs.rm(temp, { recursive: true, force: true });
}
process.exit(0);
