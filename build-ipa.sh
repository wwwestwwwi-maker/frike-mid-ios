#!/bin/bash
# Build an unsigned (ad-hoc signed) Frike Mid IPA on a Mac
# (GitHub Actions macos-15-intel runner).
# Requires Xcode + XcodeGen (brew install xcodegen).
#
# The game files come from the Android APK: text files (index.html,
# style.css, js/*.js) live in Web/ as-is, binary files (ph/*.webp phone
# photos, fonts/*.woff2) live in WebB64/ as base64 text because binary
# files do not survive the snapshot push to GitHub. This script
# reassembles the full Web/ tree into the app resources, generates the
# AppIcon catalog, builds with XcodeGen + xcodebuild, ad-hoc signs and
# zips Payload/ into FrikeMid-unsigned.ipa.
set -euo pipefail
cd "$(dirname "$0")"

# Mirror all output to a log file. GitHub hides Actions logs behind
# sign-in, but workflow-command annotations are public, so on failure
# the last log lines are re-emitted as ::error:: annotations that are
# visible on the run page without an account.
LOG="build-output.log"
: > "$LOG"
exec > >(tee -a "$LOG") 2>&1
on_exit() {
  set +x
  rc=$?
  if [ "$rc" -ne 0 ]; then
    sleep 1
    tail_lines=$(tail -n 30 "$LOG" || true)
    echo "::error::build-ipa.sh failed with exit code $rc; last log lines follow"
    printf '%s\n' "$tail_lines" | while IFS= read -r line; do
      esc=$(printf '%s' "$line" | sed 's/%/%25/g; s/\r/%0D/g')
      echo "::error::$esc"
    done
  fi
}
trap on_exit EXIT
set -x

WEB="FrikeMid/Resources/Web"
rm -rf FrikeMid/Resources
mkdir -p "$WEB"

# --- Game files ---------------------------------------------------------
cp -R Web/. "$WEB/"

decoded=0
while IFS= read -r -d '' f; do
  rel="${f#WebB64/}"
  out="$WEB/${rel%.b64}"
  mkdir -p "$(dirname "$out")"
  # macOS base64 decodes with -D; fall back to GNU -d just in case.
  if ! base64 -D -i "$f" -o "$out" 2>/dev/null; then
    base64 -d "$f" > "$out"
  fi
  decoded=$((decoded + 1))
done < <(find WebB64 -name '*.b64' -type f -print0)
echo "Decoded $decoded binary game file(s) from WebB64/"

# Fail loudly if anything from the APK is missing: a partial game is
# worse than no build.
test -f "$WEB/index.html"
test -f "$WEB/style.css"
js_count=$(find "$WEB/js" -name '*.js' -type f | wc -l | tr -d ' ')
ph_count=$(find "$WEB/ph" -name '*.webp' -type f | wc -l | tr -d ' ')
font_count=$(find "$WEB/fonts" -name '*.woff2' -type f | wc -l | tr -d ' ')
echo "Game files: js=$js_count phone-photos=$ph_count fonts=$font_count"
test "$js_count" -eq 21
test "$ph_count" -eq 131
test "$font_count" -eq 6

# --- App icon -----------------------------------------------------------
# White pixel FK on black, same as the Android launcher icon.
ICON_SRC="AppIcon-decoded.png"
if ! base64 -D -i AssetsB64/AppIcon.png.b64 -o "$ICON_SRC" 2>/dev/null; then
  base64 -d AssetsB64/AppIcon.png.b64 > "$ICON_SRC"
fi
ICON_DIR="FrikeMid/Assets.xcassets/AppIcon.appiconset"
mkdir -p "$ICON_DIR"
for size in 1024 180 167 152 120 87 80 76 60 58 40 29; do
  sips -z "$size" "$size" "$ICON_SRC" --out "$ICON_DIR/icon-$size.png" >/dev/null
done
cat > "$ICON_DIR/Contents.json" <<'JSONEOF'
{
  "images" : [
    { "filename" : "icon-1024.png", "idiom" : "ios-marketing", "scale" : "1x", "size" : "1024x1024" },
    { "filename" : "icon-180.png", "idiom" : "iphone", "scale" : "3x", "size" : "60x60" },
    { "filename" : "icon-120.png", "idiom" : "iphone", "scale" : "2x", "size" : "60x60" },
    { "filename" : "icon-120.png", "idiom" : "iphone", "scale" : "3x", "size" : "40x40" },
    { "filename" : "icon-80.png", "idiom" : "iphone", "scale" : "2x", "size" : "40x40" },
    { "filename" : "icon-87.png", "idiom" : "iphone", "scale" : "3x", "size" : "29x29" },
    { "filename" : "icon-58.png", "idiom" : "iphone", "scale" : "2x", "size" : "29x29" },
    { "filename" : "icon-60.png", "idiom" : "iphone", "scale" : "3x", "size" : "20x20" },
    { "filename" : "icon-40.png", "idiom" : "iphone", "scale" : "2x", "size" : "20x20" },
    { "filename" : "icon-167.png", "idiom" : "ipad", "scale" : "2x", "size" : "83.5x83.5" },
    { "filename" : "icon-152.png", "idiom" : "ipad", "scale" : "2x", "size" : "76x76" },
    { "filename" : "icon-76.png", "idiom" : "ipad", "scale" : "1x", "size" : "76x76" },
    { "filename" : "icon-58.png", "idiom" : "ipad", "scale" : "2x", "size" : "29x29" },
    { "filename" : "icon-29.png", "idiom" : "ipad", "scale" : "1x", "size" : "29x29" },
    { "filename" : "icon-40.png", "idiom" : "ipad", "scale" : "2x", "size" : "20x20" }
  ],
  "info" : { "author" : "xcode", "version" : 1 }
}
JSONEOF
echo "AppIcon.appiconset generated in $ICON_DIR"

# --- Build --------------------------------------------------------------
xcodegen generate

xcodebuild -project FrikeMid.xcodeproj \
  -scheme FrikeMid \
  -configuration Release \
  -sdk iphoneos \
  -derivedDataPath build \
  CODE_SIGNING_ALLOWED=NO \
  CODE_SIGNING_REQUIRED=NO \
  build

APP="build/Build/Products/Release-iphoneos/FrikeMid.app"
test -d "$APP"
test -f "$APP/Resources/Web/index.html"
test -f "$APP/Resources/Web/js/brain-weights.js"
test -f "$APP/Resources/Web/js/main.js"
bundle_js=$(find "$APP/Resources/Web/js" -name '*.js' -type f | wc -l | tr -d ' ')
bundle_ph=$(find "$APP/Resources/Web/ph" -name '*.webp' -type f | wc -l | tr -d ' ')
echo "In bundle: js=$bundle_js phone-photos=$bundle_ph"
test "$bundle_js" -eq 21
test "$bundle_ph" -eq 131
test -f "$APP/Assets.car"
file "$APP/FrikeMid"
plutil -extract CFBundleIdentifier raw "$APP/Info.plist"
plutil -extract CFBundleShortVersionString raw "$APP/Info.plist"

# Ad-hoc sign so signers that expect an existing signature (like the
# Expressive Keys build) can re-sign and install the app.
echo "Ad-hoc signing $APP"
codesign --force --deep --sign - --timestamp=none "$APP"
codesign --verify --deep --strict "$APP"
echo "Ad-hoc signature OK"

rm -rf Payload FrikeMid-unsigned.ipa
mkdir -p Payload
cp -R "$APP" Payload/
zip -qr FrikeMid-unsigned.ipa Payload
rm -rf Payload

ls -lh FrikeMid-unsigned.ipa
shasum -a 256 FrikeMid-unsigned.ipa
echo "Done: FrikeMid-unsigned.ipa"
echo "Sign and install it with AltStore / SideStore / TrollStore."
