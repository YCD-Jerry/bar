// 把三套方向套到真实的试玩版页面上截图，只换颜色和图，不改 App 代码。
// 先在 app/ 里 npm run build:demo，再把 dist/build/h5 用静态服务开在 8123，然后：node theme-shots.mjs a b c
import fs from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
import { M, at } from '../../app/scripts/gen-art.mjs';
import { T, capEdge, cheeks, dengzai, gaizai, stool, xuBody, xuMark } from '../../app/scripts/gen-brand.mjs';
const OUT = process.env.OUT || '/tmp/ph';
fs.mkdirSync(OUT, { recursive: true });
const wrap = (vb, b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${b}</svg>`;
const uri = (vb, b) => `url("data:image/svg+xml,${encodeURIComponent(wrap(vb, b))}")`;
// 每个酒搭子眼睛的位置（和 gen-art 里 face() 的坐标一致），用来放脸蛋
const E = { lemon: [98, 96], ice: [102, 104], cherry: [98, 116], olive: [90, 104], beer: [92, 116], fizz: [98, 104], mint: [100, 102], orange: [100, 96], peanut: [100, 66], berry: [100, 100], shaker: [102, 108], cap: [100, 98] };
const RED = { cherry: '#ff9d8f', berry: '#ffb3c0', orange: '#ff6a55' };
const mate = { a: (n) => wrap('0 0 200 200', M[n]() + cheeks(E[n][0], E[n][1] + 24, n === 'peanut' ? 42 : 48, n === 'peanut' ? 13 : 16, RED[n] || '#ff5f4b')), b: (n) => wrap('0 0 200 200', M[n]()), c: (n) => wrap('0 0 200 200', capEdge(100, 100, 92, '#fff') + at(27, 26, .73, M[n]())) };
const css = {
a: `
 .hero,.uni-page-head{background:${T.a.main}!important} uni-page-body,.page,.sheet{background:${T.a.paper}!important}
 .chip.on,.btn{background:${T.a.deep}!important;color:#fff!important}
 .crew .you{background:${uri('0 0 200 200', xuMark(T.a.main))} center/100% no-repeat!important;width:112px!important;height:112px!important;margin-left:-56px!important;bottom:34px!important;color:${T.a.deep}!important;font-size:42px!important;padding-bottom:4px;box-sizing:border-box}
 .party,.party .title,.words2{color:${T.a.deep}!important}
 .party .top,.big2 .top{color:${T.a.deep}!important}
 .wrap>.top::before,.wrap>.top::after{content:'';position:absolute;width:34px;height:34px;border-radius:50%;background:var(--ch);bottom:7px;left:-9px} .wrap>.top::after{left:auto;right:-9px}
 .wrap>.next{background:${T.a.deep}!important;color:#fff!important}
 .wrap>.vacant:not(.next){background:rgba(255,255,255,.5)!important}
 .info .strong,.head .title,.head .desc{color:${T.a.deep}!important}
 .me .name{color:#fff!important}.me .soft,.hero .sub{color:${T.a.deep}!important;opacity:1!important}.as{color:${T.a.deep}!important}`,
b: `
 .hero{background:${T.b.main}!important} uni-page-body,.page,.sheet{background:${T.b.paper}!important}
 .chip.on,.btn{background:${T.b.main}!important;color:${T.b.pop}!important}
 .crew{padding-bottom:62px!important}
 .crew .peek{position:relative;z-index:0;padding-bottom:26px} .crew .peek:not(:nth-child(3))::after{content:'';position:absolute;z-index:-1;left:16px;right:16px;bottom:-52px;height:84px;background:${uri('0 0 100 100', stool(T.b.pop))} center/100% no-repeat}
 .crew .you{background:${uri('0 0 220 280', dengzai({ mood: 'laugh', look: [0, -1] }))} center/100% no-repeat!important;width:112px!important;height:143px!important;margin-left:-56px!important;bottom:16px!important;border-radius:0!important} .crew .you uni-text{display:none}
 .party{color:${T.b.deep}!important}
 .party .top{color:${T.b.deep}!important}
 .wrap>.vacant:not(.next){background:${uri('0 0 100 100', stool(T.b.main))} center/76% no-repeat!important;border-radius:0!important;transform:none!important}
 .wrap>.next{background:${T.b.main}!important;color:${T.b.pop}!important}
 .info .strong,.head .title,.head .desc{color:${T.b.deep}!important}
 .me .name,.me .soft{color:#fff!important}.as{background:${T.b.pop}!important;color:${T.b.deep}!important}`,
c: `
 .hero{background:${T.c.main}!important} uni-page-body,.page,.sheet{background:${T.c.paper}!important}
 .chip.on,.btn{background:${T.c.main}!important;color:#fff!important}
 .crew .peek{margin:0 -11px!important}
 .crew .you{background:${uri('0 0 200 200', capEdge(100, 100, 92, T.c.soft))} center/100% no-repeat!important;border-radius:0!important;width:104px!important;height:104px!important;margin-left:-52px!important;bottom:28px!important;color:${T.c.main}!important;font-size:48px!important}
 .party{color:${T.c.deep}!important}
 .party .top{color:${T.c.deep}!important}
 .party .cost{color:var(--pc)!important;background:var(--pb) center/100% no-repeat;width:84px;height:84px;margin:-14px -14px -46px 0!important;display:flex;align-items:center;justify-content:center}.cost .amt{font-size:25px!important}.cost .yen{font-size:13px!important}
 .wrap>.vacant:not(.next){background:${uri('0 0 200 200', capEdge(100, 100, 92, 'rgba(34,51,255,.16)'))} center/100% no-repeat!important}
 .wrap>.next{background:${uri('0 0 200 200', capEdge(100, 100, 92, T.c.main))} center/100% no-repeat!important;color:#fff!important;border-radius:0!important}
 .info .strong,.head .title,.head .desc{color:${T.c.deep}!important}
 .me .name,.me .soft{color:#fff!important}.as{background:${T.c.pale}!important;color:${T.c.deep}!important}`,
};
const tune = (k, T, U) => {
  const st = (e, o) => e && Object.entries(o).forEach(([a, b]) => e.style.setProperty(a, b, 'important'));
  const A = ['#ffe3da', '#ffc7ba', '#ffab99', '#ff8b77'], CH = ['#ffa08d', '#ff8772', '#ff6a55', '#f5402f'];
  document.querySelectorAll('.party,.page').forEach((c, i) => {
    if (c.matches('.page') && !c.querySelector('.head .title')) return;
    const m = (c.querySelector('.top .small')?.textContent || '').match(/(\d+) \/ (\d+)/); const r = m ? m[1] / m[2] : 1;
    const lv = r >= 1 ? 3 : r > .7 ? 2 : r > .45 ? 1 : 0;
    if (k === 'a') { st(c, { background: A[lv], '--ch': CH[lv] }); }
    if (k === 'b') st(c, { background: c.matches('.page') ? T.pop : [T.pop, T.pale, '#fff'][i % 3] });
    if (k === 'c') { const x = i % 2; st(c, { background: x ? '#dfe3ff' : T.pale, '--pb': x ? U.pink : U.blue, '--pc': x ? T.deep : '#fff' }); }
  });
  const s = document.querySelector('.page>.sheet'); if (s && document.querySelector('.head .title')) st(s, { background: T.paper });
  st(document.querySelector('.page>.top'), { background: T.main });
  const cols = { a: [['#ffc7ba', T.deep], [T.deep, '#fff'], ['#ffffff', T.deep]], b: [[T.pop, T.deep], [T.pale, T.deep], ['#fff', T.deep]], c: [[T.pale, T.deep], ['#dfe3ff', T.deep], ['#fff', T.deep]] }[k];
  document.querySelectorAll('.tile').forEach((e, i) => st(e, { background: cols[i][0], color: cols[i][1] }));
  document.querySelectorAll('.info .ico').forEach((e, i) => st(e, { background: { a: ['#ffc7ba', '#ffc7ba', '#ffc7ba'], b: [T.soft, T.soft, T.soft], c: [T.soft, T.soft, T.soft] }[k][i % 3] }));
  st(document.querySelector('.safe'), { background: { a: T.deep, b: T.main, c: T.main }[k] });
  document.querySelectorAll('.uni-tabbar__label').forEach((e, i) => { if (getComputedStyle(e).color === 'rgb(17, 17, 20)') e.style.color = T.main; });
  // 盖住导航栏里探头的小人，换成吉祥物
  const h = document.querySelector('.hero-mate'); if (h) { h.style.width = h.style.height = '44vw'; h.innerHTML = ''; h.style.background = `${U.hero} center/contain no-repeat`; }
};
const U = { a: { hero: uri('0 0 260 280', xuBody('wave', { mood: 'laugh' }, 2)) }, b: { hero: uri('0 -134 220 414', at(18, -134, .92, M.fizz()) + dengzai({ mood: 'smile', look: [0, -3] })) }, c: { hero: uri('0 0 240 300', gaizai({ mood: 'grin' })), pink: uri('0 0 200 200', capEdge(100, 100, 92, T.c.soft)), blue: uri('0 0 200 200', capEdge(100, 100, 92, T.c.main)) } };
const ks = process.argv.slice(2);
const b = await chromium.launch();
await Promise.all(ks.flatMap((k) => [['home', '/'], ['party', '/pages/party/detail?id=5'], ['mine', '/pages/mine/mine']].map(async ([n, h]) => {
  const x = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'zh-CN', deviceScaleFactor: 2, reducedMotion: 'reduce' });
  const p = await x.newPage();
  await p.route(/art\/mate-(\w+)\.svg/, (r) => { const m = r.request().url().match(/mate-(\w+)\.svg/)[1]; return M[m] ? r.fulfill({ contentType: 'image/svg+xml', body: mate[k](m) }) : r.continue(); });
  await p.route(/dcloud/, (r) => r.abort());
  const u = `http://localhost:8123/app.html?top=59&bottom=34&cutout=island#${h}`;
  await p.goto(u); await p.waitForTimeout(500); await p.evaluate(() => localStorage.setItem('zuju_token', JSON.stringify({ type: 'string', data: 'demo' }))); await p.reload(); await p.waitForTimeout(1500);
  await p.addStyleTag({ content: css[k] + '.words .h{letter-spacing:-2px}' }); await p.evaluate(`(${tune})(${JSON.stringify(k)}, ${JSON.stringify(T[k])}, ${JSON.stringify(U[k])})`); await p.waitForTimeout(500);
  await p.screenshot({ path: `${OUT}/${k}-${n}.png` }); await x.close();
})));
const s = await b.newPage({ viewport: { width: 3 * 402 + 12, height: 870 } });
for (const k of ks) { await s.setContent(`<body style="margin:12px;background:#888;display:flex;gap:12px">${['home', 'party', 'mine'].map((n) => `<img width=390 src="data:image/png;base64,${fs.readFileSync(`${OUT}/${k}-${n}.png`, 'base64')}">`).join('')}`); await s.screenshot({ path: `${OUT}/${k}.png` }); }
await b.close();
