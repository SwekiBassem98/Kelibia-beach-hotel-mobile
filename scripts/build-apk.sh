#!/usr/bin/env bash
# Builds an installable release APK locally (arm64-v8a + armeabi-v7a) and copies it
# to the repository root. Requires JDK 17+ and the Android SDK packages required
# by React Native (platform 37, build-tools 37, NDK 27.1.12297006, CMake 3.22.1).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

# Override these with your own paths if your toolchain lives elsewhere.
export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home}"
export ANDROID_HOME="${ANDROID_HOME:-/opt/homebrew/share/android-commandlinetools}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$JAVA_HOME/bin:$PATH"

if [ ! -x android/gradlew ]; then
  echo "› Generating native Android project…"
  CI=1 npx expo prebuild --platform android --clean
fi

echo "sdk.dir=$ANDROID_HOME" > android/local.properties

echo "› Building release APK…"
(cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,armeabi-v7a)

VERSION="$(node -p "require('./app.json').expo.version")"
OUT="KelibiaBeach-v${VERSION}.apk"
cp android/app/build/outputs/apk/release/app-release.apk "$OUT"
echo "✓ APK ready: $ROOT/$OUT"
