#!/bin/bash
# Builds ../gandalf.apk on Ubuntu, without Android Studio.
#   sudo apt install openjdk-21-jdk-headless aapt apksigner zipalign dalvik-exchange android-sdk-platform-23
# Needs the key that signs the app:  KEY=/path/gandalf-key.p12 KEY_PASS=... ./build.sh
# Phones accept an update only when it is signed with the same key and versionCode in AndroidManifest.xml is higher.
set -e
cd "$(dirname "$0")"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf out && mkdir -p out/classes
aapt package -f -m -J out -M AndroidManifest.xml -S res -A assets -I $JAR -0 arsc -F out/raw.apk
javac -nowarn -Xlint:-options --release 8 -cp $JAR -d out/classes src/Main.java
dalvik-exchange --dex --min-sdk-version=26 --output=out/classes.dex out/classes
(cd out && aapt add raw.apk classes.dex >/dev/null)
zipalign -f -p 4 out/raw.apk out/aligned.apk
apksigner sign --ks "$KEY" --ks-pass "pass:$KEY_PASS" --min-sdk-version 26 --out ../gandalf.apk out/aligned.apk
rm -rf out ../gandalf.apk.idsig
ls -l ../gandalf.apk
