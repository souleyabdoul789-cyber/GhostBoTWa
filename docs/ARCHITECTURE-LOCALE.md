# Architecture locale Ghost — ARM32 / Groq

```text
WhatsApp (Baileys)
        |
        v
Ghost adapter / agent loop
        |
        +--> mémoire de session et mémoire longue explicite
        +--> planificateur privé .tasks
        +--> registre vivant des plugins réellement chargés
        |       +--> ghost_search_commands : recherche par intention, alias, catégorie et description
        |       +--> ghost_run_command : exécution du gestionnaire canonique
        |       +--> contrôle owner/sudo/admin/groupe et confirmation des actions sensibles
        |       +--> renvoi des sorties texte, images, vidéos et documents vers WhatsApp
        +--> historique .ghosthistory
        |
        v
Cerveau compatible OpenAI
        +--> Groq (par défaut, Internet requis)
        +--> llama-server local (optionnel, ARM32 expérimental)
```

## Registre des commandes

Le catalogue de l’agent n’est plus une liste blanche codée en dur. Il est construit depuis `commandHandler.commands` après le chargement des plugins. La recherche ne renvoie que des commandes réellement chargées et l’exécution résout les alias vers le gestionnaire canonique.

Les permissions des plugins sont conservées : `strictOwnerOnly`, `ownerOnly`, `adminOnly` et `groupOnly` ne sont pas contournées. Les actions sensibles et d’administration demandent une confirmation supplémentaire. Les sorties WhatsApp interceptées pendant l’exécution sont réémises sur le vrai socket, médias compris.

Le manuel `docs/MANUEL-COMMANDES-GHOST.md` est généré au démarrage depuis les métadonnées réellement chargées. `vv` est explicitement exclu de la recherche et de l’exécution de l’agent.

## Préfixes

Valeurs par défaut : `.`, `/`, `!`, `🧬`, `🧸`. Une variable `PREFIXES` définie dans `.env` remplace la liste par défaut ; pour conserver les cinq, régler `PREFIXES=.,/,!,🧬,🧸`.

## Profil ARM32

- ABI Termux visée : `arm` / AArch32.
- Groq est le chemin simple par défaut : pas de compilation llama.cpp et pas de téléchargement GGUF.
- Le mode llama.cpp local est optionnel et expérimental sur ARM32 : compilation source avec une base `armv7-a`, un seul job et test du binaire avant tout téléchargement du modèle.
- Valeurs prudentes : contexte 1024, 2 threads, parallèle 1.
- Port local : `127.0.0.1:8080`.

La compatibilité réelle de la compilation et des performances doit être vérifiée sur le téléphone ; les tests de syntaxe et de logique ne prouvent pas le succès d’un build ARM32.
