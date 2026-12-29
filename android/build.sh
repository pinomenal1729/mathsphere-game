#!/bin/sh
# Builds the Android app: sh build.sh android.jar key.jks key-password out.apk
# Needs javac, and from Ubuntu: apt install aapt apksigner zipalign dalvik-exchange
# android.jar: the Android 14 platform (from the Android SDK, or org.robolectric:android-all:14-robolectric-10818077)
# The key is NOT in this repository. The same key is needed for every later version, or phones refuse the update.
set -e
J=$(realpath "$1"); K=$(realpath "$2"); P=$3; O=$(realpath -m "$4"); H=$(cd "$(dirname "$0")" && pwd); G=$H/..; T=$(mktemp -d)
mkdir -p $T/assets/www $T/gen $T/cls
for f in index.html manifest.webmanifest lib app quest people voice video; do cp -r $G/$f $T/assets/www/; done
cp $G/*.js $G/*.png $T/assets/www/; rm -f $T/assets/www/video/*.webm $T/assets/www/sw.js $T/assets/www/app/shot-*
aapt package -f -m -J $T/gen -M $H/AndroidManifest.xml -S $H/res -A $T/assets -I $J -F $T/a.apk
javac -nowarn --release 8 -cp $J -d $T/cls $(find $H/src $T/gen -name '*.java')
(cd $T && dalvik-exchange --dex --min-sdk-version=24 --output=classes.dex cls && aapt add a.apk classes.dex >/dev/null)
zipalign -f -p 4 $T/a.apk $T/b.apk
apksigner sign --ks $K --ks-pass pass:$P --min-sdk-version 24 --out $O $T/b.apk
apksigner verify --verbose --min-sdk-version 24 $O | head -5
rm -rf $T; ls -la $O
