#!/bin/zsh
cd "$(dirname "$0")"
exec /bin/zsh scripts/start.sh --web --localhost "$@"
