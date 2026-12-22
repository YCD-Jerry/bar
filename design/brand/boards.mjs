// 三套品牌方向的提案画板 → Design 画布用的 .dc.html。
// node boards.mjs <输出目录> <字体地址> <截图地址表.json>
import fs from 'node:fs';
import { M, at, face } from '../../app/scripts/gen-art.mjs';
import { T, capEdge, cheeks, dengzai, gaizai, stool, xuBody, xuHead, xuMark } from '../../app/scripts/gen-brand.mjs';

const [OUT, FONT, SHOTS] = process.argv.slice(2);
const shots = JSON.parse(fs.readFileSync(SHOTS, 'utf8'));
const D = "font-family:'Zuju','PingFang SC',sans-serif;font-weight:700";
const svg = (vb, w, h, b, st = '') => `<svg viewBox="${vb}" width="${w}" height="${h}" aria-hidden="true" style="display:block;flex:none;${st}">${b}</svg>`;
const tx = (x, y, size, fill, s, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Zuju, PingFang SC, sans-serif" font-weight="700" font-size="${size}" fill="${fill}">${s}</text>`;

/** 三套的名字牌：名字永远坐在各自的符号里。420×200。 */
const lock = {
  a: (bg, fill = '#fff', ink = T.a.deep) => `<rect x="30" y="20" width="360" height="160" rx="80" fill="${fill}"/>${cheeks(210, 134, 176, 38, bg)}${tx(210, 136, 118, ink, '局序')}`,
  b: (seat = T.b.pop, ink = T.b.main) => `<path d="M116 118L92 236M304 118L328 236" stroke="${seat}" stroke-width="30" stroke-linecap="round"/><path d="M108 188h204" stroke="${seat}" stroke-width="22"/><rect x="20" y="4" width="380" height="144" rx="72" fill="${seat}"/>${tx(210, 116, 112, ink, '局序')}`,
  c: (fill = T.c.soft, ink = T.c.main) => `${capEdge(210, 130, 118, fill)}<circle cx="210" cy="130" r="96" fill="none" stroke="${ink}" stroke-width="5"/>${tx(210, 160, 82, ink, '局序')}`,
};
/** 花纹：同一个符号错开排，大面积底色上用。 */
const pattern = (k, w, h, c, step = 104) => {
  let s = '';
  for (let r = 0, y = 0; y < h + step; r++, y += step * 0.82) for (let x = r % 2 ? step / 2 : 0; x < w + step; x += step) {
    if (k === 'a') s += cheeks(x, y, 21, 13, c);
    if (k === 'b') s += `<g transform="translate(${x} ${y}) rotate(${(r + Math.round(x / step)) % 2 ? 180 : 0}) scale(.5) translate(-50 -54)">${stool(c)}</g>`;
    if (k === 'c') s += `${capEdge(x, y, 26, c)}`;
  }
  return s;
};
const icon = {
  a: `<rect width="200" height="200" fill="${T.a.main}"/>${at(4, 4, 0.96, xuMark(T.a.main, { mood: 'smile', look: [1, 0] }))}`,
  b: `<rect width="200" height="200" fill="${T.b.main}"/><path d="M62 96L42 176M138 96L158 176" stroke="${T.b.pop}" stroke-width="22" stroke-linecap="round"/><path d="M56 142h88" stroke="${T.b.pop}" stroke-width="16"/><rect x="18" y="34" width="164" height="78" rx="39" fill="${T.b.pop}"/>${face(100, 66, { s: 0.92, gap: 46 })}`,
  c: `<rect width="200" height="200" fill="${T.c.main}"/>${capEdge(100, 100, 80, T.c.soft)}<circle cx="100" cy="100" r="64" fill="#ffe3ee"/>${face(100, 94, { s: 1.05, gap: 44 })}`,
};
const S = {
  a: {
    letter: 'A', title: '脸红', small: T.a.deep, pat: '#ff5b45',
    who: '阿序', whoLine: '圆脸是桌子，两团脸蛋是座位。',
    sym: '两团脸蛋', symLine: '贴在谁脸上，谁就是局序的。桌子、按钮、杯子都能贴。',
    ratio: [[60, T.a.main, '脸蛋红', '#fff'], [25, T.a.deep, '酒瓶绿', '#fff'], [15, T.a.pale, '浅脸红', T.a.deep]], colLine: '红配深绿，黑字全部换成酒瓶绿。',
    moods: [['还没人', 'flat', 0], ['来了几个', 'smile', 1], ['成局了', 'laugh', 3], ['满座', 'wow', 4]].map(([n, m, l]) => [n, svg('0 0 200 200', 124, 124, xuHead({ mood: m }, l))]),
    hero: svg('0 0 260 280', 520, 560, xuBody('wave', { mood: 'laugh', look: [-1, 1] }, 3)),
    symArt: `${at(10, 10, 0.9, xuMark(T.a.main))}<g>${at(210, 10, 0.9, M.lemon())}${cheeks(210 + 88, 10 + 108, 43, 15, '#ff5f4b')}</g><rect x="420" y="40" width="250" height="120" rx="60" fill="#fff"/>${cheeks(545, 128, 116, 28, T.a.soft)}${tx(545, 116, 46, T.a.deep, '差 2 人')}`,
  },
  b: {
    letter: 'B', title: '留座', small: '#ffffff', pat: '#5022cf',
    who: '凳仔', whoLine: '一张会走路的空凳子，到处找人来坐。',
    sym: '空凳子', symLine: '看到凳子就是有座。空位、定位点、加载动画都用它。',
    ratio: [[60, T.b.main, '葡萄紫', '#fff'], [25, T.b.pop, '青提绿', T.b.deep], [15, T.b.pale, '浅葡萄', T.b.deep]], colLine: '紫底绿字，两种颜色永远一起出现。',
    moods: [['等人', { mood: 'flat', look: [3, 0] }, ''], ['看见你了', { mood: 'laugh' }, ''], ['有人坐了', { mood: 'smile', look: [0, -3] }, 'lemon'], ['满座', { mood: 'zen' }, 'beer']].map(([n, f, m]) => [n, svg('-10 -132 240 410', 114, 195, `${dengzai(f)}${m ? at(24, -132, 0.86, M[m]()) : ''}`)]),
    hero: svg('-14 -180 260 450', 358, 620, `${dengzai({ mood: 'laugh', look: [0, -2] }, 1)}${at(4, -172, 1.04, M.cherry({ look: [2, 2] }))}`),
    symArt: `<g transform="translate(16 20) scale(1.6)">${stool(T.b.pop)}</g><g transform="translate(236 20) scale(1.6)">${stool('#fff')}</g><path d="M545 176c-52 -44 -76 -64 -76 -96a76 76 0 0 1 152 0c0 32 -24 52 -76 96z" fill="#fff"/><g transform="translate(499 32) scale(.92)">${stool(T.b.main)}</g>`,
  },
  c: {
    letter: 'C', title: '瓶盖', small: '#ffffff', pat: '#1a28e6',
    who: '盖仔', whoLine: '一只瓶盖，谁开局它就蹦出来。',
    sym: '瓶盖花边', symLine: '二十一个齿的圆边，头像、价格、印章都框在里面。',
    ratio: [[60, T.c.main, '汽水蓝', '#fff'], [25, T.c.soft, '冰粉', T.c.deep], [15, T.c.pale, '浅冰粉', T.c.deep]], colLine: '离现在的蓝色最近，改动最小。',
    moods: [['平常', 'smile', 0], ['开局', 'laugh', 1], ['吃惊', 'wow', 1], ['得意', 'smirk', 0]].map(([n, m, p]) => [n, svg('0 0 240 300', 134, 168, gaizai({ mood: m }, p))]),
    hero: svg('0 0 240 300', 460, 575, gaizai({ mood: 'laugh', look: [-1, 1] }, 1).replaceAll(T.c.main, '#4a5cff').replaceAll(T.c.deep, T.c.soft)),
    symArt: `${capEdge(100, 98, 82, T.c.soft)}${capEdge(310, 98, 82, '#fff')}${at(228, 24, 0.8, M.berry())}${capEdge(530, 98, 82, T.c.soft)}${tx(530, 116, 50, T.c.main, '¥138')}`,
  },
};

const page = (title, w, h, bg, body) => `<!doctype html>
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
<div style="position:relative;overflow:hidden;box-sizing:border-box;width:${w}px;height:${h}px;background:${bg};font-family:'PingFang SC','Noto Sans SC',sans-serif">
${body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
`;
const abs = (x, y, inner, more = '') => `<div style="position:absolute;left:${x}px;top:${y}px;${more}">${inner}</div>`;
const say = (x, y, size, color, text, more = '') => `<div style="position:absolute;left:${x}px;top:${y}px;${D};font-size:${size}px;line-height:1.15;color:${color};${more}">${text}</div>`;
const note = (x, y, color, text, w) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;font-size:22px;font-weight:600;line-height:1.5;color:${color}">${text}</div>`;

const W = 1200, H = 844;
const cover = (k) => {
  const s = S[k], t = T[k];
  const mark = { a: svg('0 0 420 200', 420, 200, lock.a(t.main)), b: svg('0 0 420 260', 400, 248, lock.b()), c: svg('80 0 260 260', 280, 280, lock.c()) }[k];
  return page(`${s.letter} ${s.title}`, W, H, t.main, `${abs(0, 0, svg(`0 0 ${W} ${H}`, W, H, pattern(k, W, H, s.pat)))}
${abs({ a: 40, b: 64, c: 64 }[k], { a: 70, b: 72, c: 62 }[k], mark)}
${say(72, 470, 104, '#ffffff', { a: '桌上人越多，<br>脸越红。', b: '这儿有座，<br>给你留的。', c: '啵的一声，<br>开局。' }[k], 'letter-spacing:-2px')}
${abs({ a: 650, b: 770, c: 690 }[k], { a: 230, b: 160, c: 210 }[k], s.hero)}`);
};
const rules = (k) => {
  const s = S[k], t = T[k];
  let x = 0;
  const bars = s.ratio.map(([p, c, n, ink]) => { const w = 1056 * p / 100; const r = `<div style="box-sizing:border-box;width:${w}px;height:190px;padding:22px 24px;background:${c};color:${ink};display:flex;flex-direction:column;justify-content:space-between"><div style="${D};font-size:34px;line-height:1.1">${n}</div><div style="font-size:18px;font-weight:700;line-height:1.3">${c.toUpperCase()}</div></div>`; x += w; return r; }).join('');
  return page(`${s.letter} 颜色、符号、吉祥物`, W, H, '#ffffff', `
${abs(72, 60, `<div style="display:flex;border-radius:44px;overflow:hidden">${bars}</div>`)}
${note(72, 262, t.deep, s.colLine, 1056)}
${abs(72, 330, `<div style="position:relative;width:700px;height:454px;border-radius:44px;overflow:hidden;background:${t.main}">${svg('0 0 700 454', 700, 454, `<g transform="translate(6 40)">${s.symArt}</g>`)}
${say(36, 272, 52, '#ffffff', s.sym)}${note(36, 346, s.small, s.symLine, 628)}</div>`)}
${abs(796, 330, `<div style="position:relative;box-sizing:border-box;width:332px;height:454px;border-radius:44px;padding:24px 20px;background:${t.pale};display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:6px">${s.moods.map(([n, a]) => `<div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:8px"><div style="height:158px;display:flex;align-items:${k === 'a' ? 'center' : 'flex-end'}">${a.replace(/width="(\d+)" height="(\d+)"/, (m, w, h) => h > 158 ? `width="${Math.round(w * 158 / h)}" height="158"` : m)}</div><div style="font-size:20px;font-weight:800;color:${t.deep}">${n}</div></div>`).join('')}</div>`)}`);
};
/** 实物：手机桌面、杯垫、桌牌、手环。 */
const things = (k) => {
  const s = S[k], t = T[k];
  const alt = { a: t.deep, b: t.pop, c: t.soft }[k];
  const tile = (x, y, w, h, bg, art, cap, ink = t.deep) => abs(x, y, `<div style="position:relative;width:${w}px;height:${h}px;border-radius:44px;overflow:hidden;background:${bg}">${art}<div style="position:absolute;left:32px;bottom:24px;font-size:22px;font-weight:800;color:${ink}">${cap}</div></div>`);
  const id = `ic${k}`;
  const grey = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const x = 52 + (i % 3) * 140, y = 30 + Math.floor(i / 3) * 140; return i === 4 ? '' : `<rect x="${x}" y="${y}" width="116" height="116" rx="28" fill="${['#c9ccd6', '#d6d9e1', '#bfc3cf'][i % 3]}"/>`; }).join('');
  const desk = svg('0 0 500 470', 500, 470, `${grey}<clipPath id="${id}"><rect width="200" height="200" rx="46"/></clipPath><g transform="translate(172 150) scale(.78)"><g clip-path="url(#${id})">${icon[k]}</g></g>`);
  const coaster = { a: `${`<circle cx="250" cy="206" r="164" fill="${t.main}"/>`}${at(104, 60, 1.46, xuMark(t.main, { mood: 'smile' }))}`, b: `<circle cx="250" cy="206" r="164" fill="${t.main}"/><g transform="translate(152 96) scale(1.96)">${stool(t.pop)}</g>`, c: `${capEdge(250, 206, 162, t.main)}<circle cx="250" cy="206" r="134" fill="${t.soft}"/>${tx(250, 238, 92, t.main, '局序')}` }[k];
  const sign = { a: `<g transform="translate(40 34) scale(.76)">${lock.a(t.deep)}</g>`, b: `<g transform="translate(48 30) scale(.72)">${lock.b(t.main, t.pop)}</g>`, c: `<g transform="translate(40 14) scale(.76)">${lock.c(t.main, '#fff')}</g>` }[k];
  const band = svg('0 0 640 300', 640, 300, `<g transform="rotate(-8 320 130)"><rect x="-40" y="78" width="720" height="104" fill="${t.main}"/><clipPath id="bd${k}"><rect x="-40" y="78" width="720" height="104"/></clipPath><g clip-path="url(#bd${k})"><g transform="translate(-40 86)">${pattern(k, 760, 110, k === 'a' ? '#fff' : alt, 96)}</g></g></g>`);
  return page(`${s.letter} 实物`, W, H, '#ffffff', `
${tile(48, 48, 500, 500, '#eceef3', desk, '手机桌面上', '#4a4d58')}
${tile(572, 48, 580, 420, t.pale, abs(40, 0, svg('0 0 500 400', 500, 400, coaster)), '杯垫')}
${tile(48, 572, 500, 224, t.pale, abs(0, -70, svg('0 0 640 300', 500, 300, band.replace(/^<svg[^>]*>|<\/svg>$/g, ''))), '手环')}
${tile(572, 492, 580, 304, alt, abs(100, 24, svg('0 0 400 220', 400, 220, sign)), '桌牌', k === 'a' ? '#ffffff' : t.deep)}`);
};
const phone = (k, n, title) => page(title, 390, 844, T[k].paper, `<img src="${shots[`${k}-${n}`]}" alt="${title}" style="display:block;width:390px;height:844px"><div style="position:absolute;left:132px;top:12px;width:126px;height:37px;border-radius:19px;background:#000000"></div>`);

fs.mkdirSync(OUT, { recursive: true });
const boards = {}, order = [], notes = {};
Object.keys(S).forEach((k, r) => {
  const s = S[k], y = r * 1300, U = k.toUpperCase();
  let x = 0;
  const add = (file, src, w, title) => { fs.writeFileSync(`${OUT}/${file}`, src); boards[file] = { x, y, w, h: 844, title }; order.push(file); x += w + 80; };
  add(k === 'a' ? 'Main.dc.html' : `${U}-cover.dc.html`, cover(k), W, `${s.letter} ${s.title}`);
  add(`${U}-home.dc.html`, phone(k, 'home', `${s.letter} 首页`), 390, `${s.letter} 首页`);
  add(`${U}-party.dc.html`, phone(k, 'party', `${s.letter} 组局详情`), 390, `${s.letter} 组局详情`);
  add(`${U}-mine.dc.html`, phone(k, 'mine', `${s.letter} 我的`), 390, `${s.letter} 我的`);
  add(`${U}-rules.dc.html`, rules(k), W, `${s.letter} 颜色、符号、吉祥物`);
  add(`${U}-things.dc.html`, things(k), W, `${s.letter} 实物`);
  notes[`t${k}`] = { x: 0, y: y - 260, text: `${s.letter}「${s.title}」：${s.who}（暂名），${s.whoLine}`, kind: 'title1', maxW: x - 80 };
});
fs.writeFileSync(`${OUT}/canvas.json`, JSON.stringify({ v: 3, createdOnFiles: { v: 1, at: new Date().toISOString() }, title: '局序专属设计语言：三个方向', launch: { view: 'canvas' }, pages: [], boards, order, notes, designSystems: [] }, null, 1));
