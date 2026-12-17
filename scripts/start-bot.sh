#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
mkdir -p logs

if [ ! -f .env ]; then
  cp sample.env .env
  echo '.env créé. Renseigne PAIRING_NUMBER et OWNER_NUMBER puis relance.'
  exit 2
fi

# Le mode Groq distant ne demande ni llama.cpp ni modèle GGUF.
BRAIN_MODE="$(sed -n 's/^GHOST_BRAIN_MODE=//p' .env | tail -n 1 | tr -d '\r' | tr '[:upper:]' '[:lower:]')"
if [ "$BRAIN_MODE" = "groq" ] || [ "$BRAIN_MODE" = "remote" ]; then
  if [ "$BRAIN_MODE" = "groq" ] && ! grep -q '^GROQ_API_KEY=.' .env; then
    echo 'Renseigne GROQ_API_KEY dans .env avant le démarrage.' >&2
    exit 3
  fi
  echo "Cerveau distant actif : $BRAIN_MODE (aucune compilation locale requise)."
else
  if ! curl --silent --fail --max-time 2 http://127.0.0.1:8080/health >/dev/null; then
    echo 'Démarrage du moteur local…'
    nohup bash scripts/start-model.sh > logs/llama-server.log 2>&1 &
    echo $! > logs/llama-server.pid
    READY=0
    for _ in $(seq 1 90); do
      if curl --silent --fail --max-time 2 http://127.0.0.1:8080/health >/dev/null; then READY=1; break; fi
      sleep 2
    done
    if [ "$READY" -ne 1 ]; then
      echo 'Le moteur local ne répond pas. Consulte logs/llama-server.log.' >&2
      exit 4
    fi
  fi
  node scripts/check-local-brain.mjs
fi
npm start
