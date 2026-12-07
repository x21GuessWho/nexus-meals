#!/bin/zsh
set -u
cd "$(dirname "$0")"
echo 'Connect and unlock your iPhone. Signing must already be configured in the Xcode workspace.'
/bin/zsh scripts/expo.sh run:ios --configuration Release --device --no-bundler --no-install
RESULT=$?
if [ "$RESULT" -ne 0 ]; then
  echo 'Installation stopped. Keep this window open and share the error with Codex.'
  read -r '?Press Return to close.'
fi
exit "$RESULT"
