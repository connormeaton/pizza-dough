#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
SDK=~/Library/Android/sdk
BT=$SDK/build-tools/34.0.0
JAR=$SDK/platforms/android-34/android.jar
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
rm -rf build && mkdir -p build/classes build/dex
$BT/aapt2 compile --dir res -o build/res.zip
$BT/aapt2 link -o build/unsigned.apk -I $JAR --manifest AndroidManifest.xml -A assets build/res.zip --java build/gen
$JAVA_HOME/bin/javac -source 8 -target 8 -classpath $JAR -d build/classes src/com/pizzadough/*.java build/gen/com/pizzadough/R.java 2>&1 | grep -v "warning" || true
$BT/d8 --min-api 24 --lib $JAR --output build/dex $(find build/classes -name '*.class')
(cd build/dex && zip -q ../unsigned.apk classes.dex)
$BT/zipalign -f 4 build/unsigned.apk build/aligned.apk
[ -f release.keystore ] || $JAVA_HOME/bin/keytool -genkeypair -keystore release.keystore -alias pizzadough \
  -keyalg RSA -keysize 2048 -validity 10000 -storepass pizzadough -keypass pizzadough -dname "CN=Pizza Dough" >/dev/null 2>&1
$BT/apksigner sign --ks release.keystore --ks-pass pass:pizzadough --key-pass pass:pizzadough --out ../PizzaDough.apk build/aligned.apk
$BT/apksigner verify ../PizzaDough.apk && echo "Built ../PizzaDough.apk"
