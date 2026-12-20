#!/bin/sh
# Renders scripts/og.html into assets/og-image.jpg (1200x630) with headless Chrome.
set -e
cd "$(dirname "$0")/.."
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
TMP="$(mktemp -d)"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,900 --screenshot="$TMP/og.png" "file://$PWD/scripts/og.html" >/dev/null 2>&1
magick "$TMP/og.png" -crop 1200x630+0+0 +repage -quality 86 assets/og-image.jpg
rm -rf "$TMP"
echo "assets/og-image.jpg"
