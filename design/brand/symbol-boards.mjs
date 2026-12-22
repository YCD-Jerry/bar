// 第三轮画板：八个黑白符号，加一张过关表。
// node symbol-boards.mjs <输出目录> <字体地址> [已有的 canvas.json]
import fs from 'node:fs';
import { symbols } from '../../app/scripts/gen-symbol.mjs';

const [OUT, FONT, OLD] = process.argv.slice(2);
const INK = '#0b0b0c', LINE = '#e3e3e6', GREY = '#77777d';
const svg = (b, size, label = '') => `<svg viewBox="0 0 200 200" width="${size}" height="${size}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} style="display:block;overflow:visible;flex:none">${b}</svg>`;

/** 躲在卡片后面，只露一截。from 是从哪边露出来，show 是露出多少。 */
const peek = { hv: ['top', 0.66], share: ['top', 0.6], hole: ['top', 0.55], six: ['top', 0.6], line: ['top', 0.66], droop: ['right', 0.62], slip: ['top', 0.66], low: ['bottom', 0.4] };
const hide = (s) => {
  const [from, show] = peek[s.id], z = 112, out = Math.round(z * show), rest = z - out;
  const card = 'position:absolute;background:#fff;border:3px solid #0b0b0c;border-radius:14px;box-sizing:border-box;';
  const box = { top: [`left:14px;top:${132 - out}px`, `${card}left:0;top:132px;width:140px;height:46px`], bottom: [`left:14px;top:${46 - rest}px`, `${card}left:0;top:0;width:140px;height:46px`], right: [`left:${56 - rest}px;top:34px`, `${card}left:0;top:20px;width:56px;height:140px`] }[from];
  const clip = { top: `inset(-10px -20px ${rest}px -20px)`, bottom: `inset(${rest}px -20px -10px -20px)`, right: `inset(-10px -20px -10px ${rest}px)` }[from];
  return `<div style="position:relative;width:140px;height:180px;flex:none"><div style="position:absolute;${box[0]};clip-path:${clip}">${svg(s.mark(), z)}</div><div style="${box[1]}"></div></div>`;
};

const W = 1600;
const marks = `<div style="display:grid;grid-template-columns:repeat(4,400px);grid-template-rows:repeat(2,450px)">${symbols.map((s, n) => `<div style="position:relative;display:flex;align-items:center;justify-content:center;box-sizing:border-box;border-right:${n % 4 < 3 ? 2 : 0}px solid ${LINE};border-bottom:${n < 4 ? 2 : 0}px solid ${LINE}"><div style="position:absolute;left:28px;top:20px;font:700 40px Zuju,'PingFang SC',sans-serif;color:${INK}">${n + 1}</div>${svg(s.mark(), 230, `${n + 1} ${s.name}`)}</div>`).join('')}</div>`;
const head = (t, w) => `<div style="width:${w}px;flex:none">${t}</div>`;
const heads = `<div style="display:flex;padding-left:64px;font:400 20px 'PingFang SC','Noto Sans SC',sans-serif;color:${GREY}">${head('', 330)}${head('缩小', 320)}${head('只露一截', 260)}${head('换身子，换材质', 500)}</div>`;
const row = (s, n) => `<div style="display:flex;align-items:center;height:216px;padding-left:64px;border-top:2px solid ${LINE}">
<div style="width:330px;flex:none"><div style="font:700 44px/1.2 Zuju,'PingFang SC',sans-serif;color:${INK}">${n + 1} ${s.name}</div><div style="margin-top:8px;font:400 20px/1.5 'PingFang SC','Noto Sans SC',sans-serif;color:${GREY}">${s.note}</div></div>
<div style="width:320px;flex:none;display:flex;align-items:center;gap:36px">${[96, 40, 16].map((z) => svg(s.mark(), z)).join('')}</div>
<div style="width:260px;flex:none">${hide(s)}</div>
<div style="display:flex;gap:44px">${s.skins().map((k) => svg(k, 140)).join('')}</div></div>`;
const tests = `<div style="padding-top:40px">${heads}<div style="height:20px"></div>${symbols.map(row).join('')}</div>`;

const page = (title, h, body) => `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
@font-face{font-family:'Zuju';src:url('${FONT}') format('woff2');font-weight:700}
body{margin:0}
</style>
</helmet>
<div style="position:relative;overflow:hidden;width:${W}px;height:${h}px;background:#ffffff">${body}</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${W},"height":${h}}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
`;

fs.mkdirSync(OUT, { recursive: true });
const index = OLD ? JSON.parse(fs.readFileSync(OLD, 'utf8')) : { v: 3, createdOnFiles: { v: 1, at: new Date().toISOString() }, title: '局序专属设计语言', pages: [], boards: {}, order: [], notes: {}, designSystems: [] };
index.pages = [{ id: 'r3', name: '第三轮：黑白符号' }, ...index.pages.filter((p) => p.id !== 'r3')];
index.launch = { view: 'canvas', page: 'r3' };
[['S-marks', '八个符号', 900, marks, 0], ['S-tests', '过三关', 1830, tests, 980]].forEach(([f, t, h, b, y]) => {
  fs.writeFileSync(`${OUT}/${f}.dc.html`, page(t, h, b));
  index.boards[`${f}.dc.html`] = { x: 0, y, w: W, h, title: t, page: 'r3' };
  if (!index.order.includes(`${f}.dc.html`)) index.order.push(`${f}.dc.html`);
});
fs.writeFileSync(`${OUT}/canvas.json`, JSON.stringify(index, null, 1));
