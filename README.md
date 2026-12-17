# Ghost — G-SOCIETY

Passerelle WhatsApp Node.js fondée sur Baileys, avec plugins et un cerveau IA local optionnel. Cette livraison ajoute un adaptateur OpenAI-compatible vers `llama-server`, une mémoire longue explicite, un gestionnaire de tâches privé et des scripts Termux.

## Démarrage rapide

Consulte **[README-LOCAL.md](README-LOCAL.md)** pour l’installation ARM32 Termux expérimentale, la compilation du runtime, le test obligatoire du binaire, le téléchargement séparé du modèle, la configuration `.env` et les vérifications.

## Architecture

- WhatsApp/Baileys : transport des messages.
- `lib/ghost-agent.js` : contexte, mémoire, décisions et boucle d'outils bornée.
- `lib/ghost-brain-config.js` : adaptateur local `127.0.0.1:8080` ou mode distant explicitement choisi.
- llama.cpp : moteur d'inférence local.
- Qwen3.5-0.8B Q4_K_M : modèle candidat, téléchargement séparé (~528 MB).
- `lib/ghost-long-memory.js` : souvenirs non sensibles demandés explicitement.
- `lib/ghost-task-store.js` + `.tasks` : tâches privées et confirmation de résultat par leur propriétaire.
- `lib/ghost-history.js` + `.ghosthistory` : journal local des décisions, sans contenu des messages.

## Vérifications

```bash
node scripts/self-test.mjs
```

Le test du vrai moteur nécessite le modèle chargé :

```bash
node scripts/check-local-brain.mjs
```

## Confidentialité

Le mode groupe et les messages spontanés sont désactivés par défaut. Aucun numéro personnel, fichier `.env`, dossier `session/` ou donnée de mémoire n'est inclus dans l'archive. Les conversations ne réentraînent pas automatiquement le modèle.


## Démarrage rapide ARM32 avec Groq

Le mode par défaut est maintenant `groq` : aucune compilation llama.cpp et aucun GGUF ne sont nécessaires.

1. `cp sample.env .env` (si absent).
2. `bash scripts/setup-groq.sh`.
3. Ouvre `.env` et renseigne `GROQ_API_KEY`, `OWNER_NUMBER` et `PAIRING_NUMBER`.
4. `bash scripts/start-bot.sh`.

Ghost écoute les messages ordinaires des groupes par défaut (`GHOST_GROUP_LISTEN_ALL=true`) et participe selon le contexte. Les interventions spontanées hors réponse restent séparées et désactivées. Le moteur Groq est distant : une connexion Internet est nécessaire.
