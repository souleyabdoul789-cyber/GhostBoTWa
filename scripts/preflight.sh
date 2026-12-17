#!/data/data/com.termux/files/usr/bin/bash
set -u
printf '%s\n' '=== GHOST ANDROID PREFLIGHT ==='
printf 'uname -m: '; uname -m 2>/dev/null || true
printf 'Termux package architecture: '; dpkg --print-architecture 2>/dev/null || echo 'indisponible'
printf 'Node: '; node --version 2>/dev/null || echo 'absent'
printf 'Node arch: '; node -p 'process.arch' 2>/dev/null || echo 'absent'
printf 'Android ABI list: '; getprop ro.product.cpu.abilist 2>/dev/null || echo 'indisponible'
printf 'RAM disponible: '; awk '/MemAvailable/ {printf "%.0f MiB\n", $2/1024}' /proc/meminfo 2>/dev/null || echo 'inconnue'
printf 'Espace libre HOME: '; df -h "$HOME" 2>/dev/null | awk 'NR==2 {print $4 " disponibles"}' || echo 'inconnu'
ARCH="$(dpkg --print-architecture 2>/dev/null || true)"
case "$ARCH" in
  arm)
    echo 'ABI ARM32 confirmée (Termux arm / AArch32).'
    echo 'MODE: compilation llama.cpp depuis les sources, expérimentale.'
    echo 'Le paquet llama-cpp précompilé n’est pas utilisé.'
    echo 'La documentation officielle Android de llama.cpp ne garantit pas ARM32.'
    echo 'Ne télécharge pas encore le modèle : compile et teste llama-server d’abord.'
    ;;
  aarch64)
    echo 'ABI ARM64 confirmée. Installation via le paquet Termux llama-cpp.'
    ;;
  *)
    echo "ABI non prise en charge par ces scripts : ${ARCH:-inconnue}."
    exit 43
    ;;
esac
