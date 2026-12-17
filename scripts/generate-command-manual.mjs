import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import commandHandler from '../lib/commandHandler.js';
import { buildAgentManual, listAgentPlugins } from '../lib/ghost-tool-registry.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
try {
  await commandHandler.loadCommands();
  const commands = listAgentPlugins(commandHandler.commands);
  const destination = path.join(root, 'docs', 'MANUEL-COMMANDES-GHOST.md');
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.writeFile(destination, buildAgentManual(commandHandler.commands), 'utf8');
  process.stdout.write(`Manuel généré : ${commands.length} commandes chargées.\n`);
} catch (error) {
  console.error('Impossible de générer le manuel :', error?.stack || error);
  process.exitCode = 1;
} finally {
  process.exit(process.exitCode || 0);
}
