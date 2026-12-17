# Modèle Ghost — candidat local

Modèle retenu : `mradermacher/Qwen3.5-0.8B-GGUF`.

- Architecture : `qwen35`, environ 0,8 milliard de paramètres.
- Fichier principal : `Qwen3.5-0.8B.Q4_K_M.gguf`.
- Quantification : Q4_K_M.
- Taille publiée du fichier : 528 MB.
- Licence annoncée par le dépôt : Apache-2.0.
- Source : https://huggingface.co/mradermacher/Qwen3.5-0.8B-GGUF
- Téléchargement : https://huggingface.co/mradermacher/Qwen3.5-0.8B-GGUF/resolve/main/Qwen3.5-0.8B.Q4_K_M.gguf

Le modèle n’est pas incorporé à l’archive. `scripts/download-model.sh` n’autorise le téléchargement qu’après la présence du binaire `llama-server` ; sur ARM32, `scripts/verify-runner.sh` doit donc réussir en premier.

**ARM32 :** le modèle n’a pas été chargé sur un téléphone ARM32 dans cet environnement. La compilation source de llama.cpp en baseline `armv7-a` est fournie à titre expérimental. Le chemin Android officiellement documenté par llama.cpp reste arm64-v8a. Le chargement Qwen3.5 et la génération doivent être vérifiés avec `scripts/check-local-brain.mjs` sur l’appareil.
