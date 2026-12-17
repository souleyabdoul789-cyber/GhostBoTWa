# Ghost WhatsApp 0.8.4 — Termux ARM32 / Groq

Cette édition garde le bot WhatsApp et ses plugins existants. Le cerveau Groq est le mode par défaut : **aucun modèle GGUF ni compilation de llama.cpp n'est nécessaire pour ce mode**.

## Installation rapide sur Termux

```bash
termux-setup-storage
pkg update -y
pkg install -y unzip nodejs-lts python make clang pkg-config ffmpeg
mkdir -p ~/GHOST-0.8.4
unzip -o ~/storage/downloads/ghost-whatsapp-0.8.4-ARM32-GROQ-COMMANDS.zip -d ~/GHOST-0.8.4
cd ~/GHOST-0.8.4
cp sample.env .env
```

Configure `.env` sur le téléphone :

```bash
nano .env
```

Renseigne `PAIRING_NUMBER`, `OWNER_NUMBER` et `GROQ_API_KEY`. Les numéros sont au format international, chiffres uniquement. Ne partage jamais le fichier `.env`.

Puis installe et vérifie :

```bash
npm install --legacy-peer-deps --no-audit --no-fund
node scripts/self-test.mjs
node --check index.js
bash scripts/start-bot.sh
```

Le démarrage crée ou met à jour `docs/MANUEL-COMMANDES-GHOST.md` à partir des plugins effectivement chargés. Le manuel est donc établi sur le catalogue réel du téléphone, pas sur une liste supposée.

## Comment Ghost utilise les commandes

- Ghost recherche dans le registre des commandes chargées, leurs alias, descriptions, catégories et usages.
- Il exécute le nom canonique trouvé, en transmettant les arguments au vrai gestionnaire du plugin.
- Les sorties du plugin sont renvoyées dans WhatsApp, y compris les images, vidéos, documents, audios et stickers que le plugin envoie.
- Les règles existantes de propriétaire, sudo, administrateur et groupe restent applicables.
- Les opérations sensibles ou d'administration demandent une confirmation explicite.
- La commande `vv` et son alias `viewonce` sont volontairement exclus du catalogue IA et de son exécuteur.
- Les préfixes par défaut sont `.`, `/`, `!`, `🧬` et `🧸`.

Ghost garde une personnalité propre, directe et naturelle ; il ne se présente pas comme un assistant de service client et n'imite pas la personne à qui le bot rend hommage.

## Tests et limites honnêtes

`node scripts/self-test.mjs` vérifie le routage dynamique, les alias, l'exécution d'un gestionnaire, la restitution des médias, les permissions, la confirmation et l'exclusion de `vv`. Les fichiers JavaScript/MJS et scripts shell ont aussi été contrôlés syntaxiquement dans l'environnement de préparation.

**Limite ARM32 :** l'installation complète des dépendances natives, le couplage WhatsApp et les appels Groq réels doivent encore être validés sur le téléphone Termux. En particulier, `better-sqlite3` peut nécessiter une compilation native ; si `npm install` échoue, ne lance pas `npm audit fix --force` et conserve le message d'erreur.

Le manuel complet des commandes n'est écrit qu'après le chargement des plugins sur l'appareil. Les plugins non installés ou en erreur de chargement ne seront pas annoncés comme disponibles.

## Mode llama.cpp facultatif

Le chemin GGUF/llama.cpp est séparé et expérimental sur ARM32. Ne lance pas les scripts de téléchargement de modèle lorsque `GHOST_BRAIN_MODE=groq`. Les 528 MB d'un poids GGUF ne prouvent pas que le modèle peut être chargé avec les buffers requis sur un environnement Android ARM32.

## Sécurité / données

L'archive ne contient pas `.env`, de clé Groq, de session WhatsApp, de base de données personnelle, d'historique de conversation ou de `node_modules`. Conserve une copie de `session/` et des fichiers `data/` avant toute réinstallation d'un bot déjà utilisé.
