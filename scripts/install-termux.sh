#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

if [ -z "${PREFIX:-}" ] || [[ "$PREFIX" != *com.termux* ]]; then
  echo 'Ce script doit être lancé dans Termux.' >&2
  exit 2
fi

# Chemin rapide ARM32/Groq : aucun compilateur, FFmpeg ou llama.cpp requis.
if [ ! -f .env ]; then cp sample.env .env; fi
BRAIN_MODE="$(sed -n 's/^GHOST_BRAIN_MODE=//p' .env | tail -n 1 | tr -d '\r' | tr '[:upper:]' '[:lower:]')"
if [ -z "$BRAIN_MODE" ] || [ "$BRAIN_MODE" = "groq" ] || [ "$BRAIN_MODE" = "remote" ]; then
  echo 'Installation des outils de compilation nécessaires aux modules natifs Android/ARM32.'
  pkg update -y
  pkg install -y nodejs-lts python make clang pkg-config ffmpeg
  node --version
  npm --version
  npm install --legacy-peer-deps --no-audit --no-fund
  echo 'Installation Ghost/Groq terminée. Aucun llama.cpp ni GGUF requis.'
  echo 'Renseigne GROQ_API_KEY, OWNER_NUMBER et PAIRING_NUMBER dans .env.'
  echo 'Puis lance : bash scripts/start-bot.sh'
  exit 0
fi

ARCH="$(dpkg --print-architecture)"
case "$ARCH" in
  aarch64)
    pkg update -y
    pkg install -y nodejs-lts python clang make cmake git curl unzip llama-cpp
    command -v llama-server >/dev/null || {
      echo 'llama-server est introuvable après installation de llama-cpp.' >&2
      exit 3
    }
    ;;
  arm)
    echo 'ARM32 détecté : aucune dépendance llama-cpp précompilée ne sera installée.'
    echo 'Construction locale expérimentale du serveur llama.cpp (baseline ARMv7 sans options CPU natives).'
    pkg update -y
    pkg install -y nodejs-lts python clang make cmake ninja git curl unzip file

    AVAILABLE_KB="$(df -Pk "$HOME" | awk 'NR==2 {print $4}')"
    if [ -n "$AVAILABLE_KB" ] && [ "$AVAILABLE_KB" -lt 1500000 ]; then
      echo "Espace libre insuffisant : ${AVAILABLE_KB} Ko. Prévois au moins 1,5 Go avant la compilation." >&2
      exit 5
    fi

    LLAMA_SRC="${GHOST_LLAMA_SRC:-$HOME/.cache/ghost/llama.cpp}"
    mkdir -p "$(dirname "$LLAMA_SRC")"
    if [ ! -d "$LLAMA_SRC/.git" ]; then
      if [ -e "$LLAMA_SRC" ]; then
        echo "Le chemin existe mais ne contient pas un dépôt llama.cpp : $LLAMA_SRC" >&2
        exit 6
      fi
      git clone --depth 1 https://github.com/ggml-org/llama.cpp.git "$LLAMA_SRC"
    else
      echo "Sources llama.cpp déjà présentes : $LLAMA_SRC"
    fi

    cmake -S "$LLAMA_SRC" -B "$LLAMA_SRC/build-arm32" -G Ninja \
      -DCMAKE_BUILD_TYPE=Release \
      -DGGML_NATIVE=OFF \
      -DGGML_CPU_ARM_ARCH=armv7-a \
      -DGGML_CPU_ALL_VARIANTS=OFF \
      -DGGML_OPENMP=OFF \
      -DGGML_LLAMAFILE=OFF \
      -DLLAMA_BUILD_SERVER=ON \
      -DLLAMA_BUILD_TESTS=OFF \
      -DLLAMA_BUILD_EXAMPLES=OFF \
      -DLLAMA_CURL=OFF

    cmake --build "$LLAMA_SRC/build-arm32" --target llama-server --parallel 1
    if [ ! -x "$LLAMA_SRC/build-arm32/bin/llama-server" ]; then
      echo 'La compilation s’est terminée sans produire llama-server.' >&2
      exit 7
    fi
    echo "Serveur ARM32 compilé : $LLAMA_SRC/build-arm32/bin/llama-server"
    echo 'IMPORTANT : construction expérimentale, pas encore certifiée sur cet appareil.'
    ;;
  *)
    echo "Architecture Termux non prise en charge : $ARCH" >&2
    exit 4
    ;;
esac

if [ ! -f .env ]; then cp sample.env .env; fi
npm install --legacy-peer-deps --no-audit --no-fund

printf '\nInstallation terminée.\n'
echo 'Avant le téléchargement du modèle, exécute : bash scripts/verify-runner.sh'
echo 'Puis, si le test du runner réussit : bash scripts/download-model.sh'
echo 'Démarrage : bash scripts/start-bot.sh'
