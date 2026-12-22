"""从抖音美好体（Douyin Sans，SIL OFL 1.1，可商用）生成两份字体：

1. src/styles/font.scss：只含界面和题库用到的字，base64 内嵌，小程序也能用。
2. src/static/h5/zuju-full.woff2：GB2312 全部汉字，给局名、昵称这类动态文字用。
   小程序包体有限，把同一个文件传到自己的 CDN，再配 VITE_FONT_URL。

用法：先 `npm pack @chinese-fonts/dymh` 解压，然后
      pip install fonttools brotli && FONT_SRC=<解压目录>/package/dist/DouyinSansBold npm run font
"""
import base64, glob, io, os, re
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.environ['FONT_SRC']

ui = set(map(chr, range(0x20, 0x7F))) | set('¥–·，。！？、：；“”《》（）…—￥')
for f in glob.glob(f'{ROOT}/src/**/*', recursive=True):
    if re.search(r'\.(vue|ts|js|json)$', f) and 'demo' not in f:
        text = open(f, encoding='utf8').read()
        text = re.sub(r'<!--.*?-->|/\*.*?\*/|(?<!:)//[^\n]*', '', text, flags=re.S)
        ui |= {c for c in text if ord(c) > 0x7F}
full = set(ui)
for hi in range(0xB0, 0xF8):
    for lo in range(0xA1, 0xFF):
        try:
            full.add(bytes([hi, lo]).decode('gb2312'))
        except UnicodeDecodeError:
            pass

def build(chars, flavor):
    """源字体被切成很多 CFF 分片，逐字取轮廓、转成 TrueType 曲线，重新拼成一个字体。"""
    glyphs, metrics, cmap, head = {'.notdef': TTGlyphPen(None).glyph()}, {'.notdef': (500, 0)}, {}, None
    for f in sorted(glob.glob(f'{SRC}/*.woff2')):
        font = TTFont(f)
        head = head or font
        table = font.getBestCmap() or {}
        gs = font.getGlyphSet()
        for c in chars:
            u = ord(c)
            if u not in table or u in cmap:
                continue
            pen = TTGlyphPen(None)
            gs[table[u]].draw(Cu2QuPen(pen, 1.0, reverse_direction=True))
            name = f'u{u:04X}'
            glyphs[name] = pen.glyph()
            metrics[name] = (gs[table[u]].width, 0)
            cmap[u] = name
    fb = FontBuilder(head['head'].unitsPerEm, isTTF=True)
    fb.setupGlyphOrder(list(glyphs))
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics({n: (w, glyphs[n].xMin if hasattr(glyphs[n], 'xMin') else 0) for n, (w, _) in metrics.items()})
    fb.setupHorizontalHeader(ascent=880, descent=-120)
    fb.setupOS2(sTypoAscender=880, sTypoDescender=-120, usWinAscent=900, usWinDescent=200, usWeightClass=700)
    fb.setupNameTable({'familyName': 'Zuju Display', 'styleName': 'Bold', 'copyright': head['name'].getDebugName(0) or '',
                       'licenseDescription': 'SIL Open Font License 1.1', 'licenseInfoURL': 'https://openfontlicense.org'})
    fb.setupPost()
    fb.font.flavor = flavor
    buf = io.BytesIO()
    fb.font.save(buf)
    print(flavor, len(chars), 'chars', len(cmap), 'glyphs', len(buf.getvalue()) // 1024, 'KB', 'missing', ''.join(c for c in chars if ord(c) not in cmap)[:40])
    return buf.getvalue()

data = base64.b64encode(build(ui, 'woff')).decode()
with open(f'{ROOT}/src/styles/font.scss', 'w') as fh:
    fh.write('/* 由 scripts/gen-font.py 生成，不要手改。新增界面文字后重新跑 npm run font。\n   字体：抖音美好体，SIL OFL 1.1，见 scripts/font/README.md */\n')
    fh.write(f"@font-face {{ font-family: 'ZujuDisplay'; font-weight: 400 900; src: url('data:font/woff;base64,{data}') format('woff'); }}\n")
open(f'{ROOT}/src/static/h5/zuju-full.woff2', 'wb').write(build(full, 'woff2'))
