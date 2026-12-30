#!/usr/bin/env bash
# ساخت APK قسط‌بان بدون Gradle (aapt2 + javac + d8 + apksigner)
#
# پیش‌نیازها (مسیرها را با متغیرهای محیطی یا مقادیر پیش‌فرض بده):
#   ANDROID_BT      پوشه build-tools (شامل aapt2, d8, apksigner, zipalign)
#   ANDROID_JAR     مسیر android.jar پلتفرم
#   JAVA_HOME       مسیر JDK (با javac)
#
# مثال:
#   ANDROID_BT=/tmp/asdk/android-14 ANDROID_JAR=/tmp/asdk/android-34/android.jar \
#   JAVA_HOME=/tmp/asdk/jdk-21.0.13.1+2 ./android/build-apk.sh

set -euo pipefail

BT="${ANDROID_BT:-/tmp/asdk/android-14}"
AJAR="${ANDROID_JAR:-/tmp/asdk/android-34/android.jar}"
JAVA_HOME="${JAVA_HOME:-$(dirname "$(dirname "$(which java)")")}"
KEYSTORE="$(dirname "$0")/release.keystore"
KS_ALIAS="qestban"
KS_PASS="qestban-1404"

cd "$(dirname "$0")/.."
ROOT="$PWD"
A="$ROOT/android"
OUT="$A/build"
APK="$ROOT/qestban.apk"

# ۱) بیلد وب — نسخه اندروید: اسکریپت کلاسیک (IIFE) چون ES Module روی file:// بلاک می‌شود
echo "==> npm run build:android"
npm run build:android >/dev/null

# پس‌پردازش HTML برای file://:
#  - اسکریپت کلاسیک + defer (بدون type=module و crossorigin)
#  - حذف crossorigin از لینک CSS
#  - حذف لینک manifest (فچ آن روی file:// با CORS بلاک می‌شود و در APK لازم نیست)
#  - تزریق پل تم سیستم: WebView اندروید prefers-color-scheme را همیشه روشن
#    گزارش می‌دهد؛ این اسکریفت نتیجه‌ی واقعی تم سیستم را از پل جاوا می‌گیرد
#    و matchMedia را پیش از اجرای برنامه اصلاح می‌کند (باید قبل از هر اسکریپت دیگر باشد)
echo "==> patch index.html for file://"
node -e '
const fs = require("fs");
const p = "dist-android/index.html";
let s = fs.readFileSync(p, "utf8");
s = s.replace(/<script type="module"[^>]*src="\.\/app\.js"[^>]*><\/script>/, `<script defer src="./app.js"></script>`);
s = s.replace(/(<link rel="stylesheet"[^>]*?)\s+crossorigin(\="[^"]*")?([^>]*>)/g, "$1$3");
s = s.replace(/[ \t]*<link rel="manifest"[^>]*>\s*/g, "\n    ");
const bridge = `<script>(function(){try{var n=window.QestbanNative;if(n){var d=n.isSystemDark();var r=window.matchMedia.bind(window);window.matchMedia=function(q){var m=r(q);if(q&&q.indexOf("prefers-color-scheme")!==-1){try{Object.defineProperty(m,"matches",{get:function(){return d}})}catch(e){}}return m}}}catch(e){}})();</script>`;
if (!s.includes("QestbanNative")) s = s.replace("<head>", "<head>" + bridge);
fs.writeFileSync(p, s);
const after = fs.readFileSync(p, "utf8");
if (after.includes("type=\"module\"") || after.includes("crossorigin") || !after.includes("QestbanNative")) { console.error("patch failed"); process.exit(1); }
console.log("ok");
'

# ۲) آماده‌سازی فایل‌های بیلد
echo "==> prepare"
rm -rf "$OUT"
mkdir -p "$OUT/assets/www" "$OUT/gen" "$OUT/classes" "$OUT/dex"
cp -r "$ROOT/dist-android/." "$OUT/assets/www/"

# ۳) کامپایل منابع و لینک APK
echo "==> aapt2 compile+link"
"$BT/aapt2" compile --dir "$A/res" -o "$OUT/res.zip"
"$BT/aapt2" link -o "$OUT/app.unsigned.apk" \
  -I "$AJAR" \
  --manifest "$A/AndroidManifest.xml" \
  -A "$OUT/assets" \
  --min-sdk-version 21 --target-sdk-version 34 \
  --version-code 7 --version-name 1.5.0 \
  --java "$OUT/gen" \
  "$OUT/res.zip"

# ۴) کامپایل جاوا و تبدیل به dex
echo "==> javac + d8"
"$JAVA_HOME/bin/javac" --release 8 -nowarn \
  -classpath "$AJAR" \
  -d "$OUT/classes" \
  "$OUT/gen/com/qestban/app/R.java" \
  $(find "$A/src" -name '*.java')
"$BT/d8" --release --lib "$AJAR" --output "$OUT/dex" \
  $(find "$OUT/classes" -name '*.class')

# ۵) بسته‌بندی
echo "==> package + align"
cp "$OUT/app.unsigned.apk" "$OUT/app.apk"
(cd "$OUT/dex" && zip -q "$OUT/app.apk" classes.dex)
"$BT/zipalign" -f 4 "$OUT/app.apk" "$OUT/app.aligned.apk"

# ۶) امضا
echo "==> sign"
if [ ! -f "$KEYSTORE" ]; then
  echo "keystore not found: $KEYSTORE" >&2
  exit 1
fi
"$BT/apksigner" sign \
  --ks "$KEYSTORE" --ks-key-alias "$KS_ALIAS" \
  --ks-pass "pass:$KS_PASS" --key-pass "pass:$KS_PASS" \
  --out "$APK" "$OUT/app.aligned.apk"

"$BT/apksigner" verify --print-certs "$APK" | head -4
echo "==> OK: $APK ($(du -h "$APK" | cut -f1))"
