#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
[ -f .env ] || cp sample.env .env
if ! grep -q '^GROQ_API_KEY=' .env; then echo 'GROQ_API_KEY=' >> .env; fi
set_env() { key="$1"; value="$2"; if grep -q "^${key}=" .env; then sed -i "s|^${key}=.*|${key}=${value}|" .env; else printf '%s=%s\n' "$key" "$value" >> .env; fi; }
set_env GHOST_BRAIN_MODE groq
set_env GROQ_API_URL https://api.groq.com/openai/v1/chat/completions
set_env GROQ_MODEL openai/gpt-oss-20b
set_env GHOST_GROUP_LISTEN_ALL true
printf '\nConfiguration Groq prête. Ajoute ta clé dans .env : GROQ_API_KEY=...\nPuis renseigne OWNER_NUMBER et PAIRING_NUMBER si nécessaire, et lance bash scripts/start-bot.sh\n'
