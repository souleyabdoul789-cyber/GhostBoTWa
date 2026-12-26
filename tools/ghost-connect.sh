#!/usr/bin/env bash
# Ghost : connecte ce Termux à ton Ghost.   curl -fsSL https://ghostbotwa.up.railway.app/ghost-connect.sh | bash
set -eu
GH="$HOME/.ghost"; mkdir -p "$GH"; chmod 700 "$GH"
command -v node >/dev/null 2>&1 || { pkg update -y && pkg install -y nodejs-lts; }
command -v tmux >/dev/null 2>&1 || pkg install -y tmux
curl -fsSL https://ghostbotwa.up.railway.app/ghost-connector.mjs -o "$GH/connector.mjs"
if [ ! -s "$GH/token" ]; then
  T=$(LC_ALL=C tr -dc 'A-HJ-NP-Z2-9' </dev/urandom | head -c 16 | sed 's/..../-&/g')
  echo "GHOST$T" > "$GH/token"; chmod 600 "$GH/token"
fi
cat > "$PREFIX/bin/ghost" <<'CMD'
#!/usr/bin/env bash
termux-wake-lock 2>/dev/null || true
tmux has-session -t ghost-link 2>/dev/null || tmux new-session -d -s ghost-link 'node ~/.ghost/connector.mjs 2>&1 | tee ~/.ghost/connector.log'
echo "Ghost est lancé. Voir : tmux attach -t ghost-link    Arrêter : tmux kill-session -t ghost-link"
CMD
chmod +x "$PREFIX/bin/ghost"
grep -q 'ghost >/dev/null' "$HOME/.bashrc" 2>/dev/null || echo 'command -v ghost >/dev/null && ghost >/dev/null 2>&1' >> "$HOME/.bashrc"
tmux kill-session -t ghost-link 2>/dev/null || true
ghost
printf '\nDans WhatsApp (discussion avec toi-même), envoie :\n\n    !tmx --cn %s\n\nNe partage ce jeton avec personne.\n' "$(cat "$GH/token")"
