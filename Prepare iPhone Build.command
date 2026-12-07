#!/bin/zsh
cd "$(dirname "$0")"
/bin/zsh scripts/prepare-ios.sh
RESULT=$?
if [ "$RESULT" -ne 0 ]; then
  echo 'Preparation stopped. Keep this window open and share the error with Codex.'
  read -r '?Press Return to close.'
fi
exit "$RESULT"
