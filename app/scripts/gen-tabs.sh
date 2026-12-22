#!/usr/bin/env bash
# 小程序 tabBar 只收 PNG：把 t-*.svg 用 Chrome 截成 162×162 透明底 PNG，然后删掉中间 SVG。
set -euo pipefail
cd "$(dirname "$0")/../src/static"
CHROME="${CHROME:-google-chrome}"
mkdir -p tab
for f in art/t-*.svg; do
  n=$(basename "$f" .svg); n=${n#t-}
  "$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars --default-background-color=00000000 \
    --force-device-scale-factor=2 --window-size=81,81 --screenshot="$PWD/tab/$n.png" "file://$PWD/$f" >/dev/null 2>&1
  rm "$f"
done
ls -la tab
