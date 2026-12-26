#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
SDK="${ANDROID_HOME:-/opt/android-sdk}"
BUILD_TOOLS="$SDK/build-tools/35.0.0"
PLATFORM_JAR="$SDK/platforms/android-35/android.jar"
VERSION="${CROCKY_VERSION:-2.0.0}"
VERSION_CODE="${CROCKY_VERSION_CODE:-2}"

OUT_DIR="$PROJECT_DIR/build/direct-apk"
rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR/res_compiled" "$OUT_DIR/gen" "$OUT_DIR/classes" "$OUT_DIR/dex" "$OUT_DIR/apk_stage"

echo "1) Compiling Android resources with aapt2..."
"$BUILD_TOOLS/aapt2" compile --dir "$PROJECT_DIR/app/src/main/res" -o "$OUT_DIR/res_compiled/resources.zip"

echo "2) Linking resources + assets + AndroidManifest.xml..."
"$BUILD_TOOLS/aapt2" link \
  -o "$OUT_DIR/unsigned.apk" \
  -I "$PLATFORM_JAR" \
  --manifest "$PROJECT_DIR/app/src/main/AndroidManifest.xml" \
  --java "$OUT_DIR/gen" \
  --min-sdk-version 23 \
  --target-sdk-version 35 \
  --version-code "$VERSION_CODE" \
  --version-name "$VERSION" \
  --rename-manifest-package com.crocky.game \
  -A "$PROJECT_DIR/app/src/main/assets" \
  "$OUT_DIR/res_compiled/resources.zip"

echo "3) Compiling Java sources with javac..."
find "$OUT_DIR/gen" "$PROJECT_DIR/app/src/main/java" -name "*.java" > "$OUT_DIR/sources.txt"
javac --release 17 -cp "$PLATFORM_JAR" -d "$OUT_DIR/classes" @"$OUT_DIR/sources.txt"

echo "4) Converting bytecode to classes.dex with d8..."
find "$OUT_DIR/classes" -name "*.class" > "$OUT_DIR/classes.txt"
"$BUILD_TOOLS/d8" --lib "$PLATFORM_JAR" --min-api 23 --output "$OUT_DIR/dex" $(cat "$OUT_DIR/classes.txt")

echo "5) Adding classes.dex to APK..."
cp "$OUT_DIR/dex/classes.dex" "$OUT_DIR/classes.dex"
(cd "$OUT_DIR" && zip -q -u unsigned.apk classes.dex)

echo "6) Zipaligning APK..."
"$BUILD_TOOLS/zipalign" -f 4 "$OUT_DIR/unsigned.apk" "$OUT_DIR/aligned.apk"

echo "7) Signing APK with debug keystore..."
KEYSTORE="$OUT_DIR/debug.keystore"
keytool -genkeypair -v \
  -keystore "$KEYSTORE" \
  -alias androiddebugkey \
  -storepass android \
  -keypass android \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -dname "CN=CroCkY Debug,O=CroCkY,C=EG" >/dev/null 2>&1

mkdir -p "$PROJECT_DIR/dist"
FINAL_APK="$PROJECT_DIR/dist/CroCkY-v${VERSION}.apk"
"$BUILD_TOOLS/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-pass pass:android \
  --key-pass pass:android \
  --out "$FINAL_APK" \
  "$OUT_DIR/aligned.apk"

echo "8) Verifying APK signature..."
"$BUILD_TOOLS/apksigner" verify --verbose "$FINAL_APK" | head -n 10
ls -lh "$FINAL_APK"
echo "SUCCESS: $FINAL_APK"
