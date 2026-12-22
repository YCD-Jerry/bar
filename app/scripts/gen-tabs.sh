#!/usr/bin/env bash
# 小程序 tabBar 和地图点位只收 PNG：把 t-*.svg、p-*.svg 用 Chrome 截成 2 倍透明底 PNG，然后删掉中间 SVG。
set -euo pipefail
cd "$(dirname "$0")/../src/static"
CHROME="${CHROME:-google-chrome}"
mkdir -p tab map
shot() { # svg 宽,高 输出
  "$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars --default-background-color=00000000 \
    --force-device-scale-factor=2 --window-size="$2" --screenshot="$PWD/$3" "file://$PWD/$1" >/dev/null 2>&1
  rm "$1"
}
for f in art/t-*.svg; do n=$(basename "$f" .svg); shot "$f" 81,81 "tab/${n#t-}.png"; done
for f in art/p-*.svg; do n=$(basename "$f" .svg); shot "$f" 96,120 "map/${n#p-}.png"; done
ls -la tab map
