#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
ARCH="$(dpkg --print-architecture 2>/dev/null || true)"
LLAMA_SRC="${GHOST_LLAMA_SRC:-$HOME/.cache/ghost/llama.cpp}"
if [ "$ARCH" = arm ]; then
  BIN="$LLAMA_SRC/build-arm32/bin/llama-server"
else
  BIN="$(command -v llama-server || true)"
fi
if [ -z "$BIN" ] || [ ! -x "$BIN" ]; then
  echo 'llama-server absent ou non exécutable. Lance d’abord scripts/install-termux.sh.' >&2
  exit 2
fi
printf 'Binaire : %s\n' "$BIN"
file "$BIN" 2>/dev/null || true
if command -v readelf >/dev/null 2>&1; then
  readelf -h "$BIN" | grep -E 'Class:|Machine:' || true
fi
if [ "$ARCH" = arm ]; then
  case "$(file -b "$BIN" 2>/dev/null || true)" in
    *ARM*|*arm*) ;;
    *) echo 'Le binaire ne semble pas être un exécutable ARM : arrêt.' >&2; exit 3 ;;
  esac
fi
"$BIN" --version
printf '\nPASS : le binaire llama-server démarre et affiche sa version.\n'
echo 'Ce test ne charge pas encore le modèle GGUF ; lance download-model.sh seulement après ce succès.'
