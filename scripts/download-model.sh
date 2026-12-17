#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

ARCH="$(dpkg --print-architecture 2>/dev/null || true)"
if [ "$ARCH" != arm ] && [ "$ARCH" != aarch64 ]; then
  echo "Téléchargement annulé : architecture Termux non prise en charge ('$ARCH')." >&2
  exit 42
fi

if [ "$ARCH" = arm ]; then
  bash "$(dirname "$0")/verify-runner.sh"
else
  command -v llama-server >/dev/null || {
    echo 'llama-server absent : lance scripts/install-termux.sh.' >&2
    exit 2
  }
fi

MODEL_DIR="models"
MODEL_FILE="$MODEL_DIR/Qwen3.5-0.8B.Q4_K_M.gguf"
PART_FILE="$MODEL_FILE.part"
MODEL_URL='https://huggingface.co/mradermacher/Qwen3.5-0.8B-GGUF/resolve/main/Qwen3.5-0.8B.Q4_K_M.gguf?download=true'
mkdir -p "$MODEL_DIR"

if [ -s "$MODEL_FILE" ]; then
  MAGIC="$(head -c 4 "$MODEL_FILE" 2>/dev/null || true)"
  if [ "$MAGIC" = 'GGUF' ]; then
    echo "Modèle déjà présent : $MODEL_FILE"
    exit 0
  fi
  echo 'Le fichier présent ne possède pas l’en-tête GGUF attendu.' >&2
  exit 4
fi

echo 'Téléchargement du modèle Qwen3.5-0.8B Q4_K_M (~528 MB).'
echo 'Le téléchargement n’est lancé qu’après la vérification du binaire llama-server.'
echo 'curl reprend un fichier .part si le serveur accepte Range.'
curl --fail --location --retry 4 --retry-delay 3 --continue-at - "$MODEL_URL" -o "$PART_FILE"

MAGIC="$(head -c 4 "$PART_FILE" 2>/dev/null || true)"
SIZE="$(wc -c < "$PART_FILE" | tr -d ' ')"
if [ "$MAGIC" != 'GGUF' ] || [ "$SIZE" -lt 450000000 ]; then
  echo "Fichier incomplet ou invalide (magic=$MAGIC, bytes=$SIZE). Il reste dans $PART_FILE pour reprise." >&2
  exit 5
fi
mv "$PART_FILE" "$MODEL_FILE"
sha256sum "$MODEL_FILE" | tee "$MODEL_FILE.sha256"
echo 'Modèle téléchargé ; en-tête GGUF et taille contrôlés. SHA-256 local enregistré.'
