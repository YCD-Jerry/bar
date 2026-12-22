// 第二轮：把三只怪家伙放进真实的试玩版页面截图。只在截图时注入，不改 App 代码。
// 先在 app/ 里 npm run build:demo，把 dist/build/h5 用静态服务开在 8123：OUT=… node weird-shots.mjs neck mouth legs
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { K, leg, legsGuy, mouthGuy, neckFoot, neckHead, neckKnot, rope, tooth } from '../../app/scripts/gen-mascot.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.env.OUT || '/tmp/ph2';
fs.mkdirSync(OUT, { recursive: true });
const svg = (vb, w, h, b, st = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" style="${st}">${b}</svg>`;
const at = (x, y, s, b, r = 0, fx = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s * fx} ${s})">${b}</g>`;
const N = K.neck, U = K.mouth, G = K.legs;

const base = (bg, ink, paper, btn, on = '#fff') => `
 .hero,.page>.top{background:${bg}!important} uni-page-body,.page,.page>.sheet{background:${paper}!important}
 .chip.on,.btn{background:${btn}!important;color:${on}!important}
 .party,.party .top,.info .strong,.head .title,.head .desc,.wrap>.top{color:${ink}!important}
 .wrap>.next{background:${ink}!important;color:#fff!important}
 .peek-bar,.topbar .peek{visibility:hidden!important}`;
const css = {
  neck: `${base(N.bg, N.ink, '#f1f8fd', N.main)} .hero .h,.hero .sub,.me .name,.me .soft{color:${N.ink}!important} .crew{visibility:hidden}`,
  mouth: `${base(U.bg, U.bg, U.main, U.bg, U.main)} .party .top{background:#d3f7e2!important} .hero .h{color:${U.main}!important} .hero .sub{color:#fff!important} .crew{height:62px!important;visibility:hidden} .page>.sheet{margin-top:0!important;padding-top:104px!important;border-radius:0!important} .me .name{color:${U.main}!important} .me .soft{color:#fff!important}`,
  legs: `${base(G.bg, G.ink, '#fff4ef', G.ink)} .crew{visibility:hidden;height:236px!important} .party{margin-bottom:58px!important} .me .name,.me .soft{color:#fff!important}`,
};
// 注入的图：[挂在谁身上, 样式, 图]
const art = {
  neck: {
    home: [['.hero', 'left:0;top:0;z-index:3', svg('0 0 390 440', 390, 440, `${at(64, 377, 0.62, neckFoot())}${rope([[64, 360], [72, 322], [124, 300], [196, 316], [268, 334], [338, 316], [366, 262], [340, 210], [288, 212], [272, 258], [312, 290], [358, 256], [372, 190], [364, 120], [330, 76]], 30, [9])}${at(326, 68, 0.6, neckHead(0.5), 0, -1)}`)]],
    mine: [['.page>.top', 'right:2px;top:106px;z-index:0', svg('0 0 420 460', 206, 226, neckKnot(0.2))]],
  },
  mouth: {
    home: [['.page>.sheet', 'left:0;top:-58px;z-index:2', svg('0 0 390 170', 390, 170, `${tooth(58, 0, 36, 50, -6)}${tooth(130, -14, 50, 66, 2)}${tooth(284, -4, 34, 54, 7)}<path d="M0 58a195 40 0 0 1 390 0v20H0z" fill="${U.main}"/><ellipse cx="195" cy="60" rx="166" ry="28" fill="${U.ink}"/><path d="M150 66C162 46 254 46 266 70C274 92 262 104 262 124a36 36 0 0 1 -72 0C190 104 156 92 150 66z" fill="${U.tongue}"/><path d="M212 74C220 88 224 96 225 122" fill="none" stroke="#d9345a" stroke-width="5" stroke-linecap="round"/><ellipse cx="72" cy="128" rx="10" ry="12" fill="${U.ink}"/><ellipse cx="330" cy="120" rx="10" ry="12" fill="${U.ink}"/>`, 'overflow:visible')]],
    mine: [['.page>.top', 'right:4px;top:96px;z-index:0', svg('0 0 420 460', 210, 230, mouthGuy(150))]],
  },
  legs: {
    home: [['.hero', 'left:-150px;bottom:13px;z-index:1', svg('0 0 760 372', 510, 250, legsGuy(760, 10))]],
    card: svg('0 0 330 74', 330, 74, [40, 104, 226, 288].map((x, i) => leg(x, 0, 60 - (i % 2) * 6, [-8, 8, -6, 8][i], i, { ...G }, 13)).join('')),
    mine: [['.page>.top', 'right:4px;top:116px;z-index:0', svg('0 0 340 372', 200, 219, legsGuy(330, 5))]],
  },
};
const tune = (k, A, n, C) => {
  const put = (e, st, h) => { if (!e) return; const d = document.createElement('div'); d.style.cssText = `position:absolute;pointer-events:none;line-height:0;${st}`; d.innerHTML = h; if (getComputedStyle(e).position === 'static') e.style.position = 'relative'; e.appendChild(d); return d; };
  document.querySelectorAll('img[src*="mate-"],image,uni-image').forEach((e) => { const r = e.getBoundingClientRect(); if (r.top < 100 && r.width < 60 && !e.closest('.gear')) e.style.visibility = 'hidden'; });
  document.querySelectorAll('.words').forEach((e) => { e.style.position = 'relative'; e.style.zIndex = 2; });
  for (const [q, st, h] of A[n] || []) put(document.querySelector(q), st, h);
  const T = { neck: ['#ffd8c6', '#dff3ff'], mouth: ['#ffffff', '#ffd3dc'], legs: ['#c9b0ff', '#ffd23f'] }[k];
  document.querySelectorAll('.party').forEach((c, i) => { c.style.setProperty('background', T[i % 2], 'important'); if (k === 'legs') { c.style.position = 'relative'; put(c, 'left:18px;top:calc(100% - 1px)', A.card.replaceAll('#c9b0ff', T[i % 2])); } });
  const t = { neck: [['#ffd8c6'], ['#bfe6ff'], ['#f1f4f7']], mouth: [['#ffd3dc'], ['#e2fbec'], ['#5c0a26', '#a5f0c6']], legs: [['#c9b0ff'], ['#ffd23f'], ['#fff']] }[k];
  document.querySelectorAll('.tile').forEach((e, i) => { e.style.setProperty('background', t[i][0], 'important'); e.style.setProperty('color', t[i][1] || C.ink, 'important'); });
  const h = document.querySelector('.hero-mate'); if (h) h.style.visibility = 'hidden';
  const as = document.querySelector('.as'); if (as) { as.style.color = C.ink; as.style.position = 'relative'; as.style.zIndex = 2; }
  document.querySelectorAll('.uni-tabbar__label').forEach((e) => { if (getComputedStyle(e).color === 'rgb(17, 17, 20)') e.style.color = { neck: C.main, mouth: C.bg, legs: C.bg }[k]; });
};
const ks = process.argv.slice(2);
const b = await chromium.launch();
await Promise.all(ks.flatMap((k) => [['home', '/'], ['mine', '/pages/mine/mine']].map(async ([n, h]) => {
  const x = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'zh-CN', deviceScaleFactor: 2, reducedMotion: 'reduce' });
  const p = await x.newPage();
  await p.route(/dcloud/, (r) => r.abort());
  await p.goto(`http://localhost:8123/app.html?top=59&bottom=34&cutout=island#${h}`); await p.waitForTimeout(500);
  await p.evaluate(() => localStorage.setItem('zuju_token', JSON.stringify({ type: 'string', data: 'demo' }))); await p.reload(); await p.waitForTimeout(1500);
  await p.addStyleTag({ content: css[k] }); await p.evaluate(`(${tune})(${JSON.stringify(k)}, ${JSON.stringify(art[k])}, ${JSON.stringify(n)}, ${JSON.stringify(K[k])})`); await p.waitForTimeout(400);
  await p.screenshot({ path: `${OUT}/${k}-${n}.png` }); await x.close();
})));
const s = await b.newPage({ viewport: { width: ks.length * 804 + 12, height: 868 } });
await s.setContent(`<body style="margin:12px;background:#888;display:flex;gap:12px">${ks.flatMap((k) => ['home', 'mine'].map((n) => `<img width=390 src="data:image/png;base64,${fs.readFileSync(`${OUT}/${k}-${n}.png`, 'base64')}">`)).join('')}`); await s.screenshot({ path: `${OUT}/all.png` });
await b.close();
