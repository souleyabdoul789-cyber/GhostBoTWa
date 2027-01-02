import { FICHES } from './ghost-fiches.js';
const EXCLUDED_COMMANDS = new Set();
const SEARCH_SYNONYMS = [
  [/calcul|calculer|calcule|addition|soustraction|multiplication|division|racine|equation|mathemati/, 'calc'],
  [/convert|conversion|unite|mesure|kilometre|kilogramme|celsius|fahrenheit/, 'units'],
  [/tradui|traduction|translate|language|langue/, 'translate'],
  [/meteo|temperature|pluie|prevision|weather/, 'weather'],
  [/definition|defini|signification|dictionnaire|define/, 'define'],
  [/encycloped|wikipedia|wiki|biographie|qui est|qu.est.ce que/, 'wikipedia'],
  [/internet|site web|latence|ping|serveur|connectivite/, 'pingweb'],
  [/telecharg|download|video|youtube|tiktok|instagram|facebook|snapchat/, 'download'],
  [/sticker|autocollant|emoji/, 'sticker'],
  [/groupe|membre|admin|administrateur|invitation|lien/, 'group'],
  [/image|photo|fond|flou|recadr/, 'image'],
  [/musique|audio|son|chanson/, 'audio']
];

function normalizeText(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}_-]+/gu, ' ')
    .trim();
}

export function isAgentPluginAllowed(name, plugin) {
  const command = String(plugin?.command || name || '').trim().toLowerCase();
  if (!command || EXCLUDED_COMMANDS.has(command)) return false;
  if (!plugin || typeof plugin.handler !== 'function') return false;
  const aliases = Array.isArray(plugin.aliases) ? plugin.aliases : [];
  if (aliases.some(alias => EXCLUDED_COMMANDS.has(String(alias).trim().toLowerCase()))) return false;
  return true;
}

export function listAgentPlugins(commands) {
  if (!(commands instanceof Map)) return [];
  return [...commands.entries()]
    .filter(([name, plugin]) => isAgentPluginAllowed(name, plugin))
    .sort(([a], [b]) => String(a).localeCompare(String(b)));
}

function definition(name, description, properties = {}, required = []) {
  return {
    type: 'function',
    function: {
      name,
      description: String(description || '').replace(/\s+/g, ' ').slice(0, 900),
      parameters: {
        type: 'object',
        properties,
        required,
        additionalProperties: false
      }
    }
  };
}

export function buildAgentToolDefinitions(commands) {
  const count = listAgentPlugins(commands).length;
  return [
    definition(
      'ghost_search_commands',
      `Rechercher dans le catalogue vivant de Ghost (${count} commandes chargées). OBLIGATOIRE avant d'exécuter une commande : cherche par intention, synonyme, nom, alias, catégorie ou description. Le résultat donne les commandes exactes disponibles. Ne prétends jamais qu'une commande existe avant cette recherche.`,
      {
        query: { type: 'string', description: 'Intention complète de la personne, en français ou avec le nom de commande.' },
        limit: { type: 'integer', description: 'Nombre de résultats souhaité, de 1 à 12.' }
      },
      ['query']
    ),
    definition(
      'ghost_run_command',
      'Exécuter une commande du menu Ghost après l’avoir trouvée avec ghost_search_commands dans ce même message. command doit être le nom canonique retourné par la recherche ; input contient les arguments utiles. Les contrôles propriétaire, administrateur et groupe restent actifs. Les actions sensibles demandent une confirmation avant exécution.',
      {
        command: { type: 'string', description: 'Nom canonique exact retourné par ghost_search_commands.' },
        input: { type: 'string', description: 'Arguments de la commande, sans préfixe.' }
      },
      ['command']
    ),
    definition('ghost_web_search', 'Chercher sur le web (actualités, faits récents, prix, personnes, définitions, tout ce que tu ne sais pas ou qui peut avoir changé). À utiliser de toi-même dès que la réponse demande une information fiable ou récente, sans attendre qu’on te le demande.', { query: { type: 'string', description: 'Requête de recherche précise.' } }, ['query']),
    definition('ghost_generate_image', 'Créer une image à partir d’une description et l’envoyer dans la discussion. À utiliser dès que la personne veut une image, un logo, une illustration, une affiche ou un dessin. Écris le prompt en anglais, détaillé.', { prompt: { type: 'string', description: 'Description détaillée de l’image, en anglais.' } }, ['prompt']),
    definition('ghost_schedule_task', 'Programmer une tâche pour plus tard, unique ou répétée : rappel, message, ou action que Ghost exécutera lui-même à l’heure dite avec tous ses outils (recherche, image, commandes). Utilise kind=reminder pour un simple rappel, kind=do pour faire exécuter une demande complète (ex. « donne-moi la météo de Niamey »), kind=status pour programmer un statut WhatsApp (Premium, texte seul : une image ou vidéo se programme avec la commande !statut en réponse au média), kind=channel pour programmer un message dans une chaîne dont la personne est admin (Premium, donner target = l’identifiant se terminant par @newsletter, obtenu par !chaineid en répondant à un message de la chaîne). Donne at (heure locale de la personne au format AAAA-MM-JJTHH:MM, calculée avec la date et l’heure locales indiquées) OU in_minutes pour « dans 10 minutes ».', {
      text: { type: 'string', description: 'Pour reminder : le texte du rappel. Pour do : la demande exacte à exécuter, formulée comme la personne la dirait.' },
      kind: { type: 'string', enum: ['reminder', 'do', 'status', 'channel'] },
      at: { type: 'string', description: 'Heure locale AAAA-MM-JJTHH:MM.' },
      in_minutes: { type: 'integer', description: 'Délai en minutes à partir de maintenant.' },
      repeat: { type: 'string', enum: ['none', 'hourly', 'daily', 'weekly', 'monthly'] },
      every_minutes: { type: 'integer', description: 'Répétition personnalisée, minimum 5 minutes.' },
      timezone: { type: 'string', description: 'Fuseau IANA seulement si la personne en précise un (ex. Europe/Paris).' },
      target: { type: 'string', description: 'Pour kind=channel uniquement : identifiant de la chaîne, se terminant par @newsletter.' }
    }, ['text', 'kind']),
    definition('ghost_fetch_url', 'Lire le contenu d’une page web ou d’un article à partir de son lien, pour le résumer, l’expliquer ou répondre à une question dessus. À utiliser dès que la personne envoie un lien.', { url: { type: 'string', description: 'Adresse complète http ou https.' } }, ['url']),
    definition('ghost_weather', 'Météo actuelle et prévisions sur 3 jours pour une ville ou un lieu.', { place: { type: 'string', description: 'Ville ou lieu, par exemple Niamey.' } }, ['place']),
    definition('ghost_convert_currency', 'Convertir un montant d’une devise à une autre au taux du jour (codes ISO : XOF, XAF, EUR, USD, NGN, MAD...).', { amount: { type: 'number' }, from: { type: 'string', description: 'Code devise source.' }, to: { type: 'string', description: 'Code devise cible.' } }, ['amount', 'from', 'to']),
    definition('ghost_create_poll', 'Créer un sondage WhatsApp dans la discussion.', { question: { type: 'string' }, options: { type: 'array', items: { type: 'string' }, description: 'De 2 à 12 choix.' }, multiple: { type: 'boolean', description: 'Autoriser plusieurs réponses.' } }, ['question', 'options']),
    definition('ghost_send_message', 'Envoyer un message WhatsApp à un autre numéro ou à la personne elle-même, au nom du propriétaire. Réservé au propriétaire.', { to: { type: 'string', description: 'Numéro avec indicatif sans + (ex. 22788034961), ou me.' }, text: { type: 'string' } }, ['to', 'text']),
    definition('ghost_plan_call', 'Programmer un appel WhatsApp avec un contact. WhatsApp ne permet pas à un bot de faire sonner un téléphone : à l’heure prévue Ghost crée un lien d’appel officiel et l’envoie au propriétaire et, si notify_contact est vrai, au contact, qui n’ont qu’à le toucher. Réservé au propriétaire. Donne at (heure locale AAAA-MM-JJTHH:MM) OU in_minutes.', {
      contact: { type: 'string', description: 'Numéro du contact avec indicatif, sans + (ex. 237690000000).' },
      media: { type: 'string', enum: ['audio', 'video'] },
      at: { type: 'string' }, in_minutes: { type: 'integer' },
      note: { type: 'string', description: 'Motif de l’appel, court.' },
      notify_contact: { type: 'boolean', description: 'Envoyer aussi le lien au contact (vrai par défaut).' }
    }, ['contact']),
    definition('ghost_diagnose', 'Auto-diagnostic de Ghost (réservé au propriétaire) : état des modèles et des quotas, mémoire, sessions, erreurs récentes et pistes de correction. action=report pour le rapport, reset_models pour remettre les modèles à zéro, research pour chercher sur le web la cause de la dernière erreur.', { action: { type: 'string', enum: ['report', 'reset_models', 'research'] } }),
    // <TERMUX>
    definition('ghost_shell', 'Ton ordinateur : le Termux de la personne, relié par le connecteur (propriétaire seulement). action=run : une commande ou un enchaînement, dans tout Termux, sans permission à demander. bg + name : tâche longue dans tmux, puis logs, stop ou list. timeout_s jusqu’à 600. Seuls les gestes qui détruiraient tout le téléphone sont refusés.', {
      action: { type: 'string', enum: ['run', 'bg', 'logs', 'stop', 'list'] },
      command: { type: 'string', description: 'Commande shell.' },
      name: { type: 'string', description: 'Nom court de la tâche tmux.' },
      timeout_s: { type: 'integer', description: 'Délai maximum en secondes (5 à 600).' }
    }),
    // </TERMUX>
    definition('ghost_list_tasks', 'Lister les tâches programmées de la personne.'),
    definition('ghost_cancel_task', 'Annuler une tâche programmée par son id, ou id=all pour toutes.', { id: { type: 'string', description: 'Id de la tâche ou all.' } }, ['id']),
    definition(
      'ghost_help',
      'Afficher le nombre de commandes et leurs catégories dans le menu Ghost. Pour trouver une commande précise, utiliser ghost_search_commands.',
      { category: { type: 'string', description: 'Catégorie facultative.' } }
    )
  ];
}

export function normalizePluginQuery(args) {
  if (typeof args === 'string') return args.trim();
  if (!args || typeof args !== 'object') return '';
  return String(args.query ?? args.input ?? args.arguments ?? args.text ?? args.expression ?? '').trim();
}

export function searchAgentPlugins(commands, query, limit = 8) {
  const plugins = listAgentPlugins(commands);
  const normalizedQuery = normalizeText(query);
  const terms = normalizedQuery.split(/\s+/).filter(t => t && !/^(le|la|les|un|une|de|du|des|moi|mon|ma|je|tu|ce|cette|en|et|pour|peux|veux|ghost)$/.test(t));
  for (const [pattern, hint] of SEARCH_SYNONYMS) {
    if (pattern.test(normalizedQuery) && !terms.includes(hint)) terms.push(hint);
  }
  const max = Math.max(1, Math.min(12, Number(limit) || 8));
  if (!terms.length) return [];

  const scored = plugins.map(([name, plugin]) => {
    const aliases = Array.isArray(plugin.aliases) ? plugin.aliases.map(String) : [];
    const fields = {
      command: normalizeText(name),
      aliases: normalizeText(aliases.join(' ')),
      category: normalizeText(plugin.category),
      description: normalizeText(plugin.description),
      usage: normalizeText(plugin.usage),
      keywords: normalizeText([FICHES[name], plugin.agentKeywords].flat().filter(Boolean).join(' '))
    };
    const haystack = Object.values(fields).join(' ');
    let score = 0;
    if (terms.includes('download') && /download|video|media/.test(`${fields.command} ${fields.category} ${fields.description}`)) score += 8;
    if (terms.includes('group') && /group|admin/.test(`${fields.command} ${fields.category} ${fields.description}`)) score += 5;
    if (terms.includes('image') && /image|photo|sticker/.test(`${fields.command} ${fields.category} ${fields.description}`)) score += 5;
    if (fields.command === normalizedQuery) score += 100;
    if (fields.aliases.split(' ').includes(normalizedQuery)) score += 90;
    if (fields.command && normalizedQuery.includes(fields.command)) score += 55;
    if (normalizedQuery && fields.command.includes(normalizedQuery)) score += 45;
    for (const term of terms) {
      if (term.length < 2) continue;
      if (fields.command.split(' ').includes(term)) score += 16;
      else if (fields.command.includes(term)) score += 10;
      if (fields.aliases.split(' ').includes(term)) score += 14;
      else if (fields.aliases.includes(term)) score += 7;
      if (fields.category.includes(term)) score += 4;
      if (fields.keywords.includes(term)) score += 7;
      if (fields.description.includes(term)) score += 5;
      if (fields.usage.includes(term)) score += 3;
    }
    const matchedTerms = terms.filter(term => term.length > 1 && haystack.includes(term)).length;
    if (matchedTerms === terms.length) score += 8;
    return { name, plugin, aliases, score, matchedTerms };
  }).filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  return scored.slice(0, max).map(({ name, plugin, aliases, score }) => ({
    command: name,
    aliases,
    category: String(plugin.category || 'misc'),
    description: String(FICHES[name] || plugin.description || `Commande ${name}`).slice(0, 500),
    usage: String(plugin.usage || '').slice(0, 300),
    permission: plugin.strictOwnerOnly ? 'propriétaire uniquement'
      : plugin.ownerOnly ? 'propriétaire ou sudo'
        : plugin.adminOnly ? 'administrateur du groupe'
          : plugin.groupOnly ? 'groupe uniquement' : 'selon la commande',
    score
  }));
}

export function resolveAgentPlugin(commands, aliases, requestedName) {
  const requested = String(requestedName || '').trim().toLowerCase();
  if (!requested || EXCLUDED_COMMANDS.has(requested)) return null;
  const canonical = commands?.has(requested) ? requested : aliases?.get(requested);
  if (!canonical || EXCLUDED_COMMANDS.has(canonical)) return null;
  const plugin = commands.get(canonical);
  return isAgentPluginAllowed(canonical, plugin) ? { command: canonical, plugin } : null;
}

export function buildAgentManual(commands) {
  const plugins = listAgentPlugins(commands);
  const categories = new Map();
  for (const [name, plugin] of plugins) {
    const category = String(plugin.category || 'misc');
    if (!categories.has(category)) categories.set(category, []);
    categories.get(category).push({ name, plugin });
  }
  const lines = [
    '# Manuel vivant des commandes Ghost',
    '',
    `Catalogue généré depuis les plugins effectivement chargés : **${plugins.length} commandes**.`,
    '',
    'Ghost consulte le registre chargé à chaque recherche avec `ghost_search_commands`, puis exécute une commande exacte avec `ghost_run_command`. Les permissions normales sont appliquées ; les actions sensibles exigent une confirmation.',
    '',
    'Chaque entrée contient sa description et, lorsqu’elle existe, sa syntaxe `usage`. Les plugins absents ou en erreur de chargement ne sont pas présentés comme disponibles.',
    ''
  ];
  for (const category of [...categories.keys()].sort()) {
    lines.push(`## ${category}`, '');
    for (const { name, plugin } of categories.get(category)) {
      const aliases = Array.isArray(plugin.aliases) && plugin.aliases.length ? ` — alias : ${plugin.aliases.join(', ')}` : '';
      lines.push(`### ${name}${aliases}`);
      lines.push(String(plugin.description || 'Aucune description fournie.').replace(/\s+/g, ' ').trim());
      if (plugin.usage) lines.push(`- Syntaxe : \`${String(plugin.usage).replace(/`/g, '')}\``);
      if (plugin.strictOwnerOnly || plugin.ownerOnly || plugin.adminOnly || plugin.groupOnly) {
        const flags = [plugin.strictOwnerOnly && 'propriétaire uniquement', plugin.ownerOnly && 'propriétaire/sudo', plugin.adminOnly && 'admin groupe', plugin.groupOnly && 'groupe seulement'].filter(Boolean);
        lines.push(`- Accès : ${flags.join(', ')}`);
      }
      lines.push('');
    }
  }
  return `${lines.join('\n').trim()}\n`;
}

export function splitCommandInput(input) {
  const text = String(input || '');
  const args = [];
  let current = '';
  let quote = '';
  let escaped = false;
  for (const char of text) {
    if (escaped) { current += char; escaped = false; continue; }
    if (char === '\\') { escaped = true; continue; }
    if (quote) {
      if (char === quote) quote = '';
      else current += char;
      continue;
    }
    if (char === '"' || char === "'") { quote = char; continue; }
    if (/\s/.test(char)) {
      if (current) { args.push(current); current = ''; }
      continue;
    }
    current += char;
  }
  if (escaped) current += '\\';
  if (current) args.push(current);
  return args;
}

export { EXCLUDED_COMMANDS };

/** Aucun filtrage : Ghost voit toujours tous ses outils. */
export const selectTools = defs => defs;

// Descriptions courtes : tous les outils restent disponibles, mais pèsent deux fois moins par requête.
// Les consignes d'usage détaillées sont déjà dans le message système de Ghost.
const SHORT = {
  ghost_search_commands: 'Chercher parmi les commandes du bot (stickers, médias, jeux, groupes...).',
  ghost_run_command: 'Lancer une commande du bot trouvée avec ghost_search_commands.',
  ghost_help: 'Aide sur les capacités de Ghost.',
  ghost_web_search: 'Chercher sur le web : infos récentes, faits, prix, personnes.',
  ghost_generate_image: 'Créer une image depuis une description (prompt en anglais) et l’envoyer.',
  ghost_schedule_task: 'Programmer un rappel (reminder) ou une action différée (do), unique ou répétée. Heure locale at AAAA-MM-JJTHH:MM ou in_minutes.',
  ghost_fetch_url: 'Lire une page web depuis son lien.',
  ghost_weather: 'Météo actuelle et 3 jours pour un lieu.',
  ghost_convert_currency: 'Convertir un montant entre deux devises (codes ISO).',
  ghost_create_poll: 'Créer un sondage WhatsApp (2 à 12 choix).',
  ghost_send_message: 'Envoyer un message à un numéro (propriétaire). to = numéro avec indicatif ou me.',
  ghost_plan_call: 'Programmer un appel : lien d’appel WhatsApp envoyé à l’heure prévue (propriétaire).',
  ghost_diagnose: 'Diagnostic de Ghost : modèles, quotas, mémoire, erreurs (propriétaire).',
    // <TERMUX>
  ghost_shell: 'Ton ordinateur Termux, relié au serveur (propriétaire). run, bg, logs, stop, list. Travaille en autonomie, corrige les erreurs.',
  // </TERMUX>
  ghost_list_tasks: 'Lister les tâches programmées.',
  ghost_cancel_task: 'Annuler une tâche par id ou all.'
};
/** Version compacte d'un outil : même nom, mêmes paramètres, texte réduit. */
export function compactTool(def) {
  const fn = def.function, props = fn.parameters?.properties || {};
  const slim = Object.fromEntries(Object.entries(props).map(([k, v]) => [k, v.enum ? { type: v.type, enum: v.enum } : v.items ? { type: v.type, items: v.items } : { type: v.type }]));
  return { type: 'function', function: { name: fn.name, description: SHORT[fn.name] || String(fn.description).slice(0, 140), parameters: { ...fn.parameters, properties: slim } } };
}
