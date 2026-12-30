#!/usr/bin/env bash
# One-command setup + start. Usage: ./run.sh [port]   (default 3001)
set -e
cd "$(dirname "$0")"
PORT="${1:-3001}"
command -v node >/dev/null || { echo "Node.js 20+ is required. See README (Ubuntu setup)."; exit 1; }
[ -d node_modules ] || npm install --no-audit --no-fund
rm -rf .next
npm run build
echo "Open http://localhost:$PORT"
npx next start -p "$PORT"
