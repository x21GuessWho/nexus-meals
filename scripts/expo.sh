#!/bin/zsh
set -eu
PROJECT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$PROJECT"
if command -v node >/dev/null 2>&1; then
  NODE="$(command -v node)"
elif [ -x "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" ]; then
  NODE="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node"
elif [ -x /opt/homebrew/bin/node ]; then
  NODE=/opt/homebrew/bin/node
else
  echo 'Node.js is needed. Install the current LTS release from https://nodejs.org, then reopen this launcher.'
  read -r '?Press Return to close.'
  exit 1
fi
export PATH="$(dirname "$NODE"):$PATH"
export EXPO_NO_TELEMETRY=1
if [ ! -d node_modules/expo ]; then
  echo 'Dependencies are missing. Open this folder in Codex and ask to install the project dependencies.'
  read -r '?Press Return to close.'
  exit 1
fi
exec "$NODE" node_modules/expo/bin/cli "$@"
