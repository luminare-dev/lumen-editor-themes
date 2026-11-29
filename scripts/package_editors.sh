#!/usr/bin/env bash
# Packages the VS Code extension (.vsix, with vsce) and the JetBrains plugin (ZIP, with the
# IntelliJ Platform Gradle Plugin) from the committed dist/ folders. CI and the release workflow
# run it; it needs Node 22, Java 21 and network access (npm, Gradle and JetBrains repositories).
# Nothing is published anywhere.
#
#   scripts/package_editors.sh OUT_DIR [vscode|jetbrains|all]
set -euo pipefail

OUT="$(mkdir -p "${1:?usage: package_editors.sh OUT_DIR [vscode|jetbrains|all]}" && cd "$1" && pwd)"
WHAT="${2:-all}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VERSION="$(tr -d '[:space:]' < "$ROOT/version.txt")"

VSCE_VERSION=4.1.1
GRADLE_VERSION=9.9.3
GRADLE_SHA256=4f2135b741f272acc88c168a52202a0a63fceee0cd61ee753da79694cd2b1e4b

vscode() {
    (cd "$ROOT/dist/vscode" && npx --yes "@vscode/vsce@${VSCE_VERSION}" package --no-dependencies \
        --out "$OUT/lumen-themes-vscode-${VERSION}.vsix")
    npx --yes "@vscode/vsce@${VSCE_VERSION}" ls --tree --packagePath "$OUT/lumen-themes-vscode-${VERSION}.vsix" 2>/dev/null \
        || unzip -l "$OUT/lumen-themes-vscode-${VERSION}.vsix"
}

gradle_bin() {
    if [ -n "${GRADLE_HOME_LUMEN:-}" ] && [ -x "$GRADLE_HOME_LUMEN/bin/gradle" ]; then
        echo "$GRADLE_HOME_LUMEN/bin/gradle"
        return
    fi
    local dir="${RUNNER_TEMP:-/tmp}/gradle-${GRADLE_VERSION}"
    if [ ! -x "$dir/bin/gradle" ]; then
        local zip="${RUNNER_TEMP:-/tmp}/gradle-${GRADLE_VERSION}-bin.zip"
        curl -fsSL -o "$zip" "https://services.gradle.org/distributions/gradle-${GRADLE_VERSION}-bin.zip"
        echo "${GRADLE_SHA256}  ${zip}" | sha256sum -c - >&2
        unzip -q -o "$zip" -d "${RUNNER_TEMP:-/tmp}"
    fi
    echo "$dir/bin/gradle"
}

jetbrains() {
    local gradle
    gradle="$(gradle_bin)"
    "$gradle" --no-daemon --console=plain -p "$ROOT/dist/jetbrains" buildPlugin verifyPluginStructure
    cp "$ROOT"/dist/jetbrains/build/distributions/*.zip "$OUT/lumen-themes-jetbrains-${VERSION}.zip"
    unzip -l "$OUT/lumen-themes-jetbrains-${VERSION}.zip"
}

case "$WHAT" in
    vscode) vscode ;;
    jetbrains) jetbrains ;;
    all) vscode; jetbrains ;;
    *) echo "unknown target: $WHAT" >&2; exit 2 ;;
esac
ls -l "$OUT"
