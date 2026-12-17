# Rapport de construction — Ghost local WhatsApp 0.8.1 ARM32

Date : 15 décembre 2026

## Correction par rapport à 0.8.0

La version 0.8.0 refusait `dpkg --print-architecture=arm` dans les scripts de précontrôle, d’installation et de téléchargement. Cela excluait le téléphone Termux ARM32 de l’utilisateur. Cette version remplace ce blocage par un parcours de compilation native expérimental ARM32 et réduit les paramètres par défaut (contexte 1024, 2 threads, 160 tokens maximum).

## Chemin ARM32 livré

- Précontrôle ARM32 explicite (`arm`).
- Dépendances de compilation Termux, sans paquet `llama-cpp` précompilé ARM64.
- Récupération peu profonde des sources officielles llama.cpp.
- Compilation `llama-server` depuis les sources avec `GGML_NATIVE=OFF`, `GGML_CPU_ARM_ARCH=armv7-a`, `GGML_CPU_ALL_VARIANTS=OFF`, OpenMP et llamafile désactivés, et un seul job.
- Vérification du binaire avant d’autoriser le téléchargement du modèle.
- Le serveur compilé est automatiquement détecté par `start-model.sh`.

## Modèle

`mradermacher/Qwen3.5-0.8B-GGUF`, `Qwen3.5-0.8B.Q4_K_M.gguf`, 528 MB, architecture `qwen35`, licence annoncée Apache-2.0. Le modèle n’est pas inclus au ZIP ; le téléchargement ne commence qu’après `verify-runner.sh`.

## Limite matérielle essentielle

La documentation Android actuelle de llama.cpp fournit un chemin Android `arm64-v8a` et ne certifie pas Android ARM32. Un rapport de problème ARMv7/Termux décrit des difficultés de compilation et de fiabilité. Des changements ggml récents permettent un repli scalaire lorsque certaines fonctions FP16 ARM32 ne sont pas disponibles, mais cela n’équivaut pas à une prise en charge certifiée.

Sources vérifiées le 15 décembre 2026 :
- https://github.com/ggml-org/llama.cpp/blob/master/docs/android.md
- https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md
- https://github.com/ggml-org/llama.cpp/issues/14699
- https://github.com/ggml-org/llama.cpp/releases
- https://huggingface.co/mradermacher/Qwen3.5-0.8B-GGUF

## Tests exécutés dans l’environnement de construction

- `node scripts/self-test.mjs` : PASS.
- `node --check` sur tous les fichiers `.js` et `.mjs` : PASS.
- `bash -n` sur tous les scripts shell : PASS.
- Branche ARM32 du précontrôle : PASS avec un `dpkg` simulé retournant `arm` (ce test valide la logique du script, pas le téléphone).
- Recherche de `.env`, session WhatsApp et `.gguf` dans l’archive : aucun fichier trouvé.
- Intégrité ZIP et empreinte SHA-256 : vérifiées après création.

## Tests non exécutables ici

- Compilation llama.cpp dans Termux ARM32 réel.
- Exécution de `llama-server` ARM32 sur le téléphone.
- Téléchargement et chargement du GGUF.
- Requête `/health` et génération réelle contre le modèle sur le téléphone.
- Mesures RAM, vitesse, stabilité Android, association WhatsApp réelle.

Cette archive est une correction des scripts et instructions ARM32, pas une preuve que l’inférence fonctionne déjà sur l’appareil. En cas d’échec de la compilation, ne télécharge pas les 528 MB du modèle.
