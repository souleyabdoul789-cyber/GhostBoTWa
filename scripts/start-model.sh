#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
ENV_MODEL_PATH=""
ENV_CTX_SIZE=""
ENV_THREADS=""
if [ -f .env ]; then
  ENV_MODEL_PATH="$(sed -n 's/^GHOST_MODEL_PATH=//p' .env | tail -n 1)"
  ENV_CTX_SIZE="$(sed -n 's/^GHOST_CTX_SIZE=//p' .env | tail -n 1)"
  ENV_THREADS="$(sed -n 's/^GHOST_THREADS=//p' .env | tail -n 1)"
fi
MODEL_PATH="${GHOST_MODEL_PATH:-${ENV_MODEL_PATH:-models/Qwen3.5-0.8B.Q4_K_M.gguf}}"
CTX_SIZE="${GHOST_CTX_SIZE:-${ENV_CTX_SIZE:-1024}}"
THREADS="${GHOST_THREADS:-${ENV_THREADS:-2}}"
LLAMA_SRC="${GHOST_LLAMA_SRC:-$HOME/.cache/ghost/llama.cpp}"
DEFAULT_BIN="$LLAMA_SRC/build-arm32/bin/llama-server"
LLAMA_SERVER_BIN="${LLAMA_SERVER_BIN:-$(command -v llama-server || true)}"
if [ -z "$LLAMA_SERVER_BIN" ] && [ -x "$DEFAULT_BIN" ]; then
  LLAMA_SERVER_BIN="$DEFAULT_BIN"
fi

if [ -z "$LLAMA_SERVER_BIN" ] || [ ! -x "$LLAMA_SERVER_BIN" ]; then
  echo 'llama-server absent. Lance bash scripts/install-termux.sh puis scripts/verify-runner.sh.' >&2
  exit 2
fi
if [ ! -s "$MODEL_PATH" ]; then
  echo "Modèle absent : $MODEL_PATH" >&2
  echo 'Après vérification du runner : bash scripts/download-model.sh' >&2
  exit 3
fi
if [ "$(head -c 4 "$MODEL_PATH")" != 'GGUF' ]; then
  echo 'Le fichier modèle ne semble pas être un GGUF valide.' >&2
  exit 4
fi

exec "$LLAMA_SERVER_BIN" \
  --model "$MODEL_PATH" \
  --host 127.0.0.1 \
  --port 8080 \
  --ctx-size "$CTX_SIZE" \
  --threads "$THREADS" \
  --parallel 1 \
  --jinja
