#!/bin/zsh
set -eu
exec /bin/zsh "$(dirname "$0")/expo.sh" start "$@"
