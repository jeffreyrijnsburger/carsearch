#!/bin/bash
# Renders og.png and the PNG icons after a change to the logo. Needs ImageMagick, and serve.py running on 8137.
set -eu; cd "$(dirname "$0")/.."; . test/browser.sh; python3 build.py; tmp=$(mktemp -d)
shot() { "$CHROME" --headless --no-sandbox --disable-gpu --user-data-dir="$tmp/$1" --hide-scrollbars --window-size=1200,900 --virtual-time-budget=3000 --screenshot="$tmp/$1.png" "http://127.0.0.1:8137/test/$1.html" 2>/dev/null; }
shot images & shot icon & wait
convert "$tmp/images.png" -crop 1200x630+0+0 +repage -strip site/og.png
convert "$tmp/icon.png" -crop 512x512+0+0 +repage -resize 180x180 -strip site/apple-touch-icon.png
convert "$tmp/icon.png" -crop 512x512+0+0 +repage -resize 96x96 -strip site/icon-96.png
rm -rf "$tmp"
