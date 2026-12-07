#!/bin/zsh
set -eu
PROJECT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$PROJECT"
export PATH="$PROJECT/.tools/bin:/opt/homebrew/bin:$PATH"
if ! command -v node >/dev/null 2>&1; then
  export PATH="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH"
fi
export EXPO_NO_TELEMETRY=1
export GEM_HOME="$PROJECT/.tools/gems"
export GEM_PATH="$GEM_HOME"
export GEM_SPEC_CACHE="$PROJECT/.tools/gem-spec-cache"
export BUNDLE_GEMFILE="$PROJECT/Gemfile"
export BUNDLE_USER_HOME="$PROJECT/.tools/bundle-home"
export BUNDLE_PATH="$PROJECT/.tools/bundle"
export CP_HOME_DIR="$PROJECT/.tools/cocoapods"
export CP_CACHE_DIR="$PROJECT/.tools/pods-cache"
unset RUBYOPT
xcodebuild -checkFirstLaunchStatus
if [ ! -x "$PROJECT/.tools/bin/bundle" ]; then
  echo 'Project-local build tools are missing. Ask Codex to prepare CocoaPods before continuing.'
  exit 1
fi
node node_modules/expo/bin/cli prebuild --platform ios --no-install
mkdir -p "$PROJECT/.tools/build-home"
HOME="$PROJECT/.tools/build-home" "$PROJECT/.tools/bin/bundle" exec ruby -rlogger -S pod install --project-directory=ios
open -a Xcode "$PROJECT/ios/NexusMeals.xcworkspace"
echo 'Choose your Personal Team under Signing & Capabilities and your connected iPhone. Set the Run scheme to Release before pressing Run.'
