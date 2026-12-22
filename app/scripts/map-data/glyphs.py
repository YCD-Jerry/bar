"""把地图上要写的字从 zuju-full.woff2 里取成轮廓，存成 glyphs.json，画图时直接用，不依赖字体文件。

用法：python3 scripts/map-data/glyphs.py 静安寺人民广场…（gen-map.mjs 缺字时会打印出完整命令）
"""
import json, os, sys
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

here = os.path.dirname(os.path.abspath(__file__))
font = TTFont(f'{here}/../../src/static/h5/zuju-full.woff2')
cmap, gs, k = font.getBestCmap(), font.getGlyphSet(), 100 / font['head'].unitsPerEm
out = {}
for c in sorted(set(''.join(sys.argv[1:]))):
    pen = SVGPathPen(gs, ntos=lambda v: str(round(v)))
    gs[cmap[ord(c)]].draw(TransformPen(pen, (k, 0, 0, -k, 0, 0)))
    out[c] = [round(gs[cmap[ord(c)]].width * k), pen.getCommands()]
json.dump(out, open(f'{here}/glyphs.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), '字')
