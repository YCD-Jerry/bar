// 生成全套原创插画（SVG）。改颜色或造型后跑：npm run art
// 画法规则：纯色块面 + 一层暗面 + 一处高光，不描边；所有角色共用同一套眼睛和嘴。
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../src/static/art/', import.meta.url));
mkdirSync(OUT, { recursive: true });

export const C = {
  ink: '#111114', white: '#ffffff', pink: '#ff5fa2', blue: '#2f5bff', yellow: '#ffd400',
  red: '#ff4b2b', purple: '#7a4dff', lime: '#c6f432', teal: '#00c2a8',
};
let uid = 0;

/** 两只眼睛 + 嘴。s 是整体缩放，look 是瞳孔偏移。 */
function face(cx, cy, { s = 1, mood = 'smile', look = [2, 1], gap = 40, blink = true } = {}) {
  const delay = ((uid * 1.37) % 4).toFixed(2);
  const eye = (x, closed) => closed
    ? `<path d="M${x - 11} 2q11 -13 22 0" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`
    : `<g class="${blink ? 'b' : ''}" style="animation-delay:-${delay}s"><ellipse cx="${x}" cy="0" rx="13" ry="16" fill="#fff"/><circle cx="${x + look[0] * 1.6}" cy="${look[1] * 2.2}" r="8.500" fill="${C.ink}"/><circle cx="${x + look[0] * 1.6 + 3}" cy="${look[1] * 2.2 - 3.500}" r="2.600" fill="#fff"/></g>`;
  const ink = `fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"`;
  const mouths = {
    smile: `<path d="M-13 26q13 13 26 0" ${ink}/>`,
    laugh: `<path d="M-18 24h36q0 24 -18 24t-18 -24z" fill="${C.ink}"/><path d="M-10 40q10 -9 20 0q-4 8 -10 8t-10 -8z" fill="${C.red}"/>`,
    wow: `<ellipse cx="0" cy="34" rx="9" ry="12" fill="${C.ink}"/>`,
    smirk: `<path d="M-11 30q14 7 24 -7" ${ink}/>`,
    flat: `<path d="M-11 30h22" ${ink}/>`,
    grin: `<path d="M-20 24h40q-2 17 -20 17t-20 -17z" fill="${C.ink}"/><path d="M-15 24h30v6h-30z" fill="#fff"/>`,
    wave: `<path d="M-18 32q6 -8 12 0t12 0t12 0" ${ink}/>`,
    tongue: `<path d="M-13 26q13 11 26 0" ${ink}/><path d="M0 31h13v8a6.500 6.500 0 0 1 -13 0z" fill="${C.red}"/>`,
  };
  const g = gap / 2;
  return `<g transform="translate(${cx} ${cy}) scale(${s})">${eye(-g, mood === 'zen')}${eye(g, mood === 'zen' || mood === 'tongue')}${mouths[mood] || mouths.smile}</g>`;
}

/** 有暗面的形体：shape 是形状标签（不带 fill），暗面用同一形状平移后裁出来。 */
function solid(shape, fill, shade, dx = -14, dy = -12, extra = '') {
  const id = `c${++uid}`;
  return `<clipPath id="${id}">${shape('')}</clipPath>${shape(`fill="${shade}"`)}<g clip-path="url(#${id})"><g transform="translate(${dx} ${dy})">${shape(`fill="${fill}"`)}</g>${extra}</g>`;
}
const el = (tag, attrs) => (more) => `<${tag} ${attrs} ${more}/>`;
const path = (d) => el('path', `d="${d}"`);
const gloss = (x, y, r = -35, rx = 13, ry = 6) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" fill="#fff" opacity=".65"/>`;

const CSS = '<style>.b{transform-box:fill-box;transform-origin:center;animation:b 4.200s infinite}@keyframes b{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}}@media (prefers-reduced-motion:reduce){.b{animation:none}}</style>';
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${CSS}${body}</svg>`;
const save = (name, w, h, body) => writeFileSync(`${OUT}${name}.svg`, svg(w, h, body));

// ---------------------------------------------------------------- 12 个酒搭子（200×200）
const cupPath = (n, r1, r2, cx, cy) => {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n;
    const r = i % 2 ? r1 : r2;
    d += `${i ? 'L' : 'M'}${(cx + r * Math.sin(a)).toFixed(1)} ${(cy - r * Math.cos(a)).toFixed(1)}`;
  }
  return `${d}Z`;
};
const M = {
  lemon: (f = {}) => `<g transform="rotate(-14 100 104)">${solid(path('M100 34c40 0 66 24 74 50c12 4 20 12 20 20s-8 16 -20 20c-8 26 -34 50 -74 50s-66 -24 -74 -50c-12 -4 -20 -12 -20 -20s8 -16 20 -20c8 -26 34 -50 74 -50z'), '#ffd400', '#f5a800')}${gloss(62, 68)}</g><path d="M128 38q6 -26 34 -26q-2 26 -34 26z" fill="#18b56b"/>${face(98, 96, { mood: 'smile', ...f })}`,
  ice: (f = {}) => `<g transform="rotate(7 100 100)">${solid(el('rect', 'x="28" y="34" width="144" height="140" rx="34"'), '#a9dfff', '#6dbdf6')}<path d="M60 34h82a30 30 0 0 1 26 18q-68 18 -134 0a30 30 0 0 1 26 -18z" fill="#e2f5ff"/><path d="M44 74v34" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g>${face(102, 104, { mood: 'flat', look: [-2, 0], ...f })}`,
  cherry: (f = {}) => `<path d="M104 62q-4 -40 34 -52" fill="none" stroke="#0f8a50" stroke-width="9" stroke-linecap="round"/><path d="M134 12q34 -8 52 20q-32 12 -52 -20z" fill="#18b56b"/>${solid(path('M100 58c14 -12 76 -10 76 56c0 44 -34 72 -76 72s-76 -28 -76 -72c0 -66 62 -68 76 -56z'), '#ff4040', '#cf1838')}${gloss(56, 88)}${face(98, 116, { mood: 'laugh', look: [0, -1], ...f })}`,
  olive: (f = {}) => `<path d="M22 178L178 16" stroke="#e0a45c" stroke-width="9" stroke-linecap="round"/><g transform="rotate(-20 100 104)">${solid(el('ellipse', 'cx="100" cy="104" rx="76" ry="64"'), '#9cc52e', '#6f9a16')}<circle cx="160" cy="86" r="15" fill="#ff4b2b"/></g>${gloss(58, 84)}${face(90, 104, { mood: 'smirk', look: [3, -1], ...f })}`,
  beer: (f = {}) => `<path d="M146 88h22a20 20 0 0 1 20 20v28a20 20 0 0 1 -20 20h-22" fill="none" stroke="#f08c00" stroke-width="15"/>${solid(path('M32 62h120v104a22 22 0 0 1 -22 22h-76a22 22 0 0 1 -22 -22z'), '#ffb31a', '#f08c00')}<path d="M30 78c-22 -6 -20 -38 4 -38c2 -24 36 -32 48 -14c14 -18 48 -10 48 14c26 -2 32 32 8 38c-4 14 -20 12 -24 2c-6 12 -24 12 -30 0c-6 24 -26 22 -26 0c-8 8 -22 8 -28 -2z" fill="#fff"/>${face(92, 116, { mood: 'grin', ...f })}`,
  fizz: (f = {}) => `${solid(el('circle', 'cx="98" cy="110" r="74"'), '#12d3b8', '#009c88')}<path d="M44 88a62 62 0 0 1 28 -34" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".7"/><circle cx="166" cy="36" r="17" fill="#12d3b8"/><circle cx="160" cy="31" r="5" fill="#fff" opacity=".8"/><circle cx="134" cy="16" r="8" fill="#009c88"/>${face(98, 104, { mood: 'wow', look: [0, -2], ...f })}`,
  mint: (f = {}) => `<path d="M100 184v-24" stroke="#0b7a45" stroke-width="10" stroke-linecap="round"/>${solid(path('M100 10c20 10 22 22 40 26c4 18 24 24 24 44c10 14 8 30 -2 42c-6 30 -30 50 -62 50s-56 -20 -62 -50c-10 -12 -12 -28 -2 -42c0 -20 20 -26 24 -44c18 -4 20 -16 40 -26z'), '#22c777', '#0f9654')}<path d="M100 30v34M100 64l-22 -16M100 64l22 -16" stroke="#0f9654" stroke-width="6" stroke-linecap="round" fill="none"/>${face(100, 102, { mood: 'zen', ...f })}`,
  orange: (f = {}) => `<circle cx="100" cy="102" r="82" fill="#ff8a1f"/><circle cx="100" cy="102" r="69" fill="#fff1d6"/>${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M100 95L74 50q26 -18 52 0z" transform="rotate(${a} 100 102)" fill="#ffae4d" stroke="#ffae4d" stroke-width="5" stroke-linejoin="round"/>`).join('')}${face(100, 96, { mood: 'tongue', ...f })}`,
  peanut: (f = {}) => `<g transform="rotate(12 100 100)">${solid(path('M100 8c34 0 52 24 52 50c0 20 -10 26 -10 38s22 24 22 50c0 28 -26 46 -64 46s-64 -18 -64 -46c0 -26 22 -38 22 -50s-10 -18 -10 -38c0 -26 18 -50 52 -50z'), '#e9b06a', '#c98639', -12, -8)}<g stroke="#c98639" stroke-width="5" stroke-linecap="round"><path d="M82 22v10M116 26v10M70 152v12M100 160v12M130 150v12"/></g></g>${face(100, 66, { mood: 'smile', s: 0.92, look: [-2, 1], ...f })}`,
  berry: (f = {}) => `${solid(path('M100 46c24 -14 78 -8 78 38c0 46 -46 104 -78 104s-78 -58 -78 -104c0 -46 54 -52 78 -38z'), '#ff4f7b', '#d92459')}<g fill="#ffe08a"><ellipse cx="46" cy="108" rx="4" ry="6"/><ellipse cx="154" cy="108" rx="4" ry="6"/><ellipse cx="68" cy="150" rx="4" ry="6"/><ellipse cx="130" cy="152" rx="4" ry="6"/><ellipse cx="100" cy="170" rx="4" ry="6"/></g><path d="M100 60l-20 14l-4 -20l-30 4l16 -22l-14 -16l28 2l6 -16l18 12l18 -12l6 16l28 -2l-14 16l16 22l-30 -4l-4 20z" fill="#18b56b"/>${face(100, 100, { mood: 'laugh', look: [2, 0], ...f })}`,
  shaker: (f = {}) => `<rect x="78" y="6" width="44" height="26" rx="10" fill="#8f97aa"/>${solid(path('M62 34h76l12 32h-100z'), '#dfe3ec', '#aab2c4', -10, 0)}${solid(path('M44 66h112l-12 104a22 22 0 0 1 -22 20h-44a22 22 0 0 1 -22 -20z'), '#c9cfdc', '#98a1b5', -18, 0)}<path d="M66 84l6 74" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>${face(102, 108, { mood: 'smirk', look: [-2, 0], ...f })}`,
  cap: (f = {}) => `${solid(path(cupPath(14, 80, 93, 100, 102)), '#5b7dff', '#2443d6', -8, -8)}<circle cx="100" cy="102" r="64" fill="#7f9aff"/>${gloss(66, 66, -40, 14, 5)}${face(100, 98, { mood: 'grin', look: [0, 1], ...f })}`,
};
for (const [k, draw] of Object.entries(M)) save(`mate-${k}`, 200, 200, draw());

// ---------------------------------------------------------------- 游戏插画（240×240）
const at = (x, y, s, body, r = 0) => `<g transform="translate(${x} ${y}) scale(${s})${r ? ` rotate(${r} 100 100)` : ''}">${body}</g>`;
const cap = (x, y, w, h, fill, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2}" fill="${fill}"${r ? ` transform="rotate(${r} ${x + w / 2} ${y + h / 2})"` : ''}/>`;
const burst = (cx, cy, r1, r2, n, fill) => `<path d="${cupPath(n, r1, r2, cx, cy)}" fill="${fill}" stroke="${fill}" stroke-width="6" stroke-linejoin="round"/>`;

/** 朝下张开的手掌。 */
const palm = (skin, shade) => `${cap(24, 62, 34, 84, shade, 38)}${cap(56, 92, 32, 96, skin, 8)}${cap(92, 98, 33, 104, skin, 2)}${cap(128, 96, 32, 98, skin, -4)}${cap(161, 84, 28, 82, skin, -12)}<rect x="52" y="22" width="134" height="106" rx="42" fill="${skin}"/><path d="M82 -60h74v100h-74z" fill="${skin}"/><path d="M72 -60h94v52a12 12 0 0 1 -12 12h-70a12 12 0 0 1 -12 -12z" fill="${C.blue}"/><path d="M84 104q34 16 72 0" fill="none" stroke="${shade}" stroke-width="6" stroke-linecap="round"/>`;
save('hand', 220, 270, at(0, 60, 1, palm('#fff', '#ffd0e3')));
/** 顶上来的手指，指肚上有脸。 */
const finger = (skin, shade, nail, f) => `${solid(path('M58 66a42 42 0 0 1 84 0v150h-84z'), skin, shade, -10, 0)}<path d="M78 34a22 16 0 0 1 44 0v6h-44z" fill="${nail}"/>${face(100, 78, { s: 0.9, gap: 36, ...f })}`;
save('finger-a', 200, 200, finger('#ffd9b8', '#f5b98c', C.purple, { mood: 'wow', look: [0, -3] }));
save('finger-b', 200, 200, finger('#c98a5b', '#a86c40', C.yellow, { mood: 'wave', look: [2, -3] }));
save('finger-c', 200, 200, finger('#f2bd92', '#dd9a68', C.red, { mood: 'grin', look: [-2, -3] }));
save('game-grab', 240, 240, `${at(-6, 130, 0.74, finger('#c98a5b', '#a86c40', C.yellow, { mood: 'wave', look: [2, -3] }), -10)}${at(56, 142, 0.74, finger('#f2bd92', '#dd9a68', C.red, { mood: 'grin', look: [0, -3] }), 2)}${at(116, 126, 0.78, finger('#ffe0c4', '#f5b98c', C.purple, { mood: 'wow', look: [-1, -3] }), 12)}<g transform="translate(34 -34) scale(.8) rotate(6 110 60)">${palm('#fff', '#ffd0e3')}</g>`);

const die = (fill, shade, mood) => `${solid(el('rect', 'x="24" y="24" width="152" height="152" rx="38"'), fill, shade, -10, -14)}<circle cx="66" cy="78" r="16" fill="${C.ink}"/><circle cx="134" cy="78" r="16" fill="${C.ink}"/><circle cx="71" cy="72" r="5" fill="#fff"/><circle cx="139" cy="72" r="5" fill="#fff"/>${mood === 'laugh' ? `<path d="M64 112h72q0 42 -36 42t-36 -42z" fill="${C.ink}"/><path d="M80 142q20 -16 40 0q-8 12 -20 12t-20 -12z" fill="${C.red}"/>` : `<path d="M74 122q26 22 52 0" fill="none" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/>`}`;
save('game-dice', 240, 240, `${at(92, 88, 0.76, die('#fff', '#c9d4ff', 'laugh'), 12)}${at(6, 30, 0.6, die(C.yellow, '#f5a800', 'smile'), -16)}${burst(196, 48, 12, 26, 6, C.pink)}`);
/** 骰盅。 */
save('cup', 320, 300, `${solid(path('M70 22h180a30 30 0 0 1 30 26l26 208h-292l26 -208a30 30 0 0 1 30 -26z'), C.yellow, '#f5a800', -26, 0)}<rect x="0" y="244" width="320" height="52" rx="26" fill="${C.ink}"/><path d="M84 52l-16 148" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity=".7"/>${face(160, 128, { s: 1.7, mood: 'smirk', look: [3, 0] })}`);

const bomb = (f, body = C.ink, shade = '#34343c') => `<path d="M140 52q18 -34 44 -18" fill="none" stroke="#e0a45c" stroke-width="10" stroke-linecap="round"/>${burst(186, 34, 8, 20, 7, C.red)}<rect x="112" y="40" width="42" height="30" rx="8" transform="rotate(28 133 55)" fill="${shade}"/><circle cx="96" cy="120" r="74" fill="${body}"/><path d="M42 104a58 58 0 0 1 30 -36" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".35"/>${f}`;
const bombFace = (mood, look) => {
  const eye = (x) => `<ellipse cx="${x}" cy="112" rx="17" ry="20" fill="#fff"/><circle cx="${x + look[0]}" cy="${112 + look[1]}" r="9" fill="${C.ink}"/>`;
  const w = `fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"`;
  const m = { smile: `<path d="M80 148q16 14 32 0" ${w}/>`, wave: `<path d="M72 152q8 -10 16 0t16 0t16 0" ${w}/>`, scream: `<ellipse cx="96" cy="158" rx="15" ry="19" fill="#fff"/><path d="M84 164q12 -9 24 0q-4 13 -12 13t-12 -13z" fill="${C.red}"/>` };
  return `${eye(72)}${eye(120)}${m[mood]}`;
};
save('bomb-calm', 220, 200, bomb(bombFace('smile', [3, 2])));
save('bomb-nervous', 220, 200, bomb(bombFace('wave', [4, -4])));
save('bomb-panic', 220, 200, bomb(bombFace('scream', [0, -6]), C.red, '#c9280c'));
save('game-number', 240, 240, `${burst(118, 130, 82, 110, 12, '#ff9d00')}${at(10, 16, 1.05, bomb(bombFace('wave', [4, -4])))}`);

const phone = (mood) => `<path d="M112 40q-8 -36 30 -34q34 2 30 -20" fill="none" stroke="#e0a45c" stroke-width="10" stroke-linecap="round"/>${solid(el('rect', 'x="44" y="36" width="116" height="188" rx="30"'), C.ink, '#34343c', 8, 0)}<rect x="56" y="50" width="92" height="160" rx="18" fill="${C.yellow}"/>${face(102, 116, { s: 1.15, mood, look: [0, -3], gap: 38 })}`;
save('phone-calm', 220, 264, at(0, 34, 1, phone('smirk')));
save('phone-panic', 220, 264, at(0, 34, 1, `${phone('wave')}${burst(174, -8, 11, 25, 8, C.yellow)}${burst(174, -8, 5, 11, 8, '#fff')}`));
save('game-fuse', 240, 240, `<g transform="rotate(12 110 130)">${at(8, 26, 0.9, phone('wave'))}</g>${burst(192, 34, 14, 34, 8, C.yellow)}${burst(192, 34, 6, 15, 8, '#fff')}<g stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"><path d="M30 92q-14 22 -4 46M206 150q12 22 0 44"/></g>`);

const lips = `<path d="M26 60c14 -24 34 -34 48 -22c14 -12 34 -2 48 22c-14 26 -30 36 -48 36s-34 -10 -48 -36z" fill="${C.red}"/><path d="M40 60q34 -10 68 0q-34 20 -68 0z" fill="#fff"/>`;
const bolt = (fill) => `<path d="M78 4L22 92h38l-14 72l66 -96h-42z" fill="${fill}" stroke="${fill}" stroke-width="10" stroke-linejoin="round"/>`;
save('lips', 148, 130, lips);
save('bolt', 134, 172, bolt(C.yellow));
save('game-truth', 240, 240, `<g transform="rotate(-13 90 130)"><rect x="18" y="46" width="124" height="172" rx="26" fill="${C.pink}"/>${at(18, 70, 0.84, lips)}</g><g transform="rotate(11 160 120)"><rect x="104" y="34" width="124" height="172" rx="26" fill="#fff"/>${at(120, 50, 0.84, bolt(C.yellow))}</g>`);

const shades = `<path d="M52 92h96" stroke="${C.ink}" stroke-width="9"/><path d="M50 84h44v14a22 18 0 0 1 -44 0zM106 84h44v14a22 18 0 0 1 -44 0z" fill="${C.ink}"/><path d="M62 90l10 0M118 90l10 0" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
const hat = `<ellipse cx="100" cy="40" rx="86" ry="17" fill="${C.ink}"/><path d="M50 38l10 -40q4 -14 20 -10q20 6 40 0q16 -4 20 10l10 40z" fill="${C.ink}"/><path d="M52 24q48 14 96 0l3 14q-50 14 -102 0z" fill="${C.red}"/>`;
save('mate-spy', 200, 230, at(0, 28, 1, `${M.lemon({ mood: 'smirk' })}${shades}${hat}`));
save('game-spy', 240, 240, `${at(4, 30, 0.56, M.orange({ look: [4, 0], mood: 'flat' }))}${at(124, 24, 0.56, M.orange({ look: [-4, 0], mood: 'wow' }))}${at(32, 78, 0.84, `${M.lemon({ mood: 'smirk' })}${shades}${hat}`)}`);

save('game-cheers', 240, 240, `${burst(120, 48, 18, 46, 8, C.yellow)}${at(-4, 66, 0.72, `<g transform="translate(200 0) scale(-1 1)">${M.beer({ mood: 'laugh' })}</g>`, 14)}${at(100, 66, 0.72, M.beer({ mood: 'grin' }), -14)}<g fill="#fff"><circle cx="76" cy="26" r="9"/><circle cx="170" cy="20" r="12"/><circle cx="52" cy="58" r="6"/></g>`);

// ---------------------------------------------------------------- 其他场景
save('ticket', 220, 180, `<g transform="rotate(-9 110 90)">${solid(path('M26 30h168a14 14 0 0 1 14 14v24a22 22 0 0 0 0 44v24a14 14 0 0 1 -14 14h-168a14 14 0 0 1 -14 -14v-24a22 22 0 0 0 0 -44v-24a14 14 0 0 1 14 -14z'), '#fff', '#ffe58a', 0, -10)}<path d="M154 46v88" stroke="${C.ink}" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round"/>${face(88, 82, { s: 1.05, mood: 'smile' })}</g>`);
save('chat', 220, 190, `${solid(path('M60 14h100a46 46 0 0 1 46 46v36a46 46 0 0 1 -46 46h-44l-44 40v-40h-12a46 46 0 0 1 -46 -46v-36a46 46 0 0 1 46 -46z'), '#fff', '#c9d4ff', -4, -12)}${face(110, 68, { s: 1.15, mood: 'laugh' })}`);
save('umbrella', 260, 260, `<path d="M130 60v150q0 26 24 26t24 -24" fill="none" stroke="${C.ink}" stroke-width="12" stroke-linecap="round"/>${solid(path('M130 14c64 0 112 44 116 104c-14 -18 -44 -18 -58 0c-14 -18 -44 -18 -58 0c-14 -18 -44 -18 -58 0c-14 -18 -44 -18 -58 0c4 -60 52 -104 116 -104z'), C.yellow, '#f5a800', -12, -6)}${at(28, 116, 0.68, M.cherry({ mood: 'zen' }))}`);
save('rays', 400, 400, Array.from({ length: 12 }, (_, i) => `<path d="M200 200L168 -90h64z" fill="#fff" opacity=".09" transform="rotate(${i * 30} 200 200)"/>`).join(''));
save('confetti', 390, 300, [[30, 60, 0, 20], [96, 20, 1, -30], [160, 70, 2, 12], [230, 24, 3, 40], [300, 66, 4, -12], [362, 28, 5, 24], [60, 150, 4, 60], [340, 150, 1, 10], [24, 240, 2, -20], [366, 236, 0, 45], [120, 120, 5, 0], [276, 126, 2, 30]].map(([x, y, k, r]) => [`<rect x="-13" y="-7" width="26" height="14" rx="4" fill="${C.pink}"/>`, `<circle r="9" fill="${C.yellow}"/>`, `<path d="M-14 6q7 -16 14 -4t14 -6" fill="none" stroke="${C.lime}" stroke-width="7" stroke-linecap="round"/>`, `<path d="M0 -12l12 21h-24z" fill="${C.teal}"/>`, `<rect x="-8" y="-8" width="16" height="16" rx="3" fill="${C.blue}"/>`, `<path d="${cupPath(5, 6, 14, 0, 0)}" fill="${C.red}"/>`][k].replace(/^<(\w+)/, `<$1 transform="translate(${x} ${y}) rotate(${r})"`)).join(''));

// ---------------------------------------------------------------- 酒鬼地图（1400×1620，方位按真实上海，距离按好看来）
{
  const W = 1400, H = 1620;
  /** 沿贝塞尔折线取点，带法线，用来给河边撒酒沫。 */
  const walk = (d, step) => {
    const n = d.match(/-?[\d.]+/g).map(Number);
    let p = n.slice(0, 2);
    const raw = [];
    for (let i = 2; i < n.length; i += 6) {
      const [a, b, c, e, f, g] = n.slice(i, i + 6);
      for (let k = 0; k < 60; k++) {
        const t = k / 60, u = 1 - t;
        raw.push([u ** 3 * p[0] + 3 * u * u * t * a + 3 * u * t * t * c + t ** 3 * f, u ** 3 * p[1] + 3 * u * u * t * b + 3 * u * t * t * e + t ** 3 * g]);
      }
      p = [f, g];
    }
    const out = [];
    let acc = 0;
    for (let i = 1; i < raw.length; i++) {
      const dx = raw[i][0] - raw[i - 1][0], dy = raw[i][1] - raw[i - 1][1], l = Math.hypot(dx, dy) || 1;
      acc += l;
      if (acc >= step) { acc = 0; out.push([...raw[i], -dy / l, dx / l]); }
    }
    return out;
  };
  const r1 = (v) => +v.toFixed(1);
  const line = (d, w, color, more = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  /** 啤酒河：白沫、暗边、酒液、亮纹、气泡。 */
  const beer = (d, w, step) => {
    const pts = walk(d, step);
    const foam = pts.map(([x, y, nx, ny], i) => [1, -1].map((s) => `<circle cx="${r1(x + s * nx * w * 0.52)}" cy="${r1(y + s * ny * w * 0.52)}" r="${r1(step * (0.44 + ((i * 7 + (s > 0 ? 3 : 0)) % 5) * 0.07))}"/>`).join('')).join('');
    const bubbles = pts.map(([x, y, nx, ny], i) => { const o = (((i * 37) % 11) / 11 - 0.5) * w * 0.62; return `<circle cx="${r1(x + nx * o)}" cy="${r1(y + ny * o)}" r="${r1(w * (0.025 + (i % 4) * 0.014))}"/>`; }).join('');
    return `<g fill="#fff">${foam}</g>${line(d, w, '#f59a00')}<g transform="translate(${r1(-w * 0.07)} ${r1(-w * 0.05)})">${line(d, w * 0.84, '#ffb81f')}</g><g fill="#ffe08a">${bubbles}</g>`;
  };

  const river = 'M880 1680C930 1520 1120 1420 1130 1240C1140 1060 940 940 930 760C920 600 990 430 1120 380C1220 340 1330 350 1460 290';
  const creek = 'M950 520C880 400 790 450 700 420C610 390 600 300 500 310C400 320 390 420 290 400C190 380 200 250 100 240C40 234 0 270 -60 260';

  const road = (d, w = 14) => line(d, w, '#fff');
  const roads = [
    road('M-20 742C300 760 600 738 900 752', 24), // 延安高架
    road('M560 -20C570 300 566 800 590 1660', 24), // 南北高架
    road('M-20 610C240 590 520 600 890 610', 16), // 南京路
    road('M-20 990C300 970 560 948 960 930', 16), // 淮海中路
    road('M-20 872C200 868 380 872 566 858'), // 巨鹿路
    road('M330 750C336 900 330 1000 352 1300'), // 富民路、东湖路
    road('M-20 1180C300 1170 620 1190 1090 1130'), // 复兴中路
    road('M160 560C170 900 150 1300 190 1660'), road('M770 420C776 800 780 1100 760 1660'),
    road('M-20 1400C400 1390 700 1400 1020 1440'), road('M400 -20C410 120 420 220 430 320'), road('M860 -20C850 160 830 300 830 420'),
    road('M-20 100C400 110 900 130 1420 60', 16), road('M1040 700C1180 760 1300 740 1420 720', 24), road('M1180 420C1190 800 1230 1100 1260 1660', 16), road('M1130 1300C1230 1320 1330 1300 1420 1290'),
  ].join('');

  // 街区底色：同一个青色分深浅，不抢角色
  const blocks = `<rect width="${W}" height="${H}" fill="#3fd9c4"/><path d="M-20 -20H1420V300L950 480L700 420L500 310L290 400L100 240L-20 260z" fill="#62e3d1"/><path d="M566 742H930L1130 1240L880 1640H590z" fill="#62e3d1"/><path d="M-20 990L570 950L590 1640H-20z" fill="#2accb6"/><path d="M930 760L1120 380L1460 290V1640H900L1130 1240z" fill="#2accb6"/>`;

  const tree = (x, y, s = 1, c = 0) => { const [a, b] = [['#8fd12e', '#64a814'], ['#18b56b', '#0d8a4e'], ['#c6f432', '#93c41a']][c % 3]; return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="-14" width="12" height="34" rx="6" fill="#a86c40"/>${solid(path('M0 -84c22 0 28 16 28 24c14 6 16 40 -6 44q-22 8 -44 0c-22 -4 -20 -38 -6 -44c0 -8 6 -24 28 -24z'), a, b, -8, -6)}</g>`; };
  const roof = ['#ff8a5c', '#ff5fa2', '#ffd400', '#7f9aff', '#fff'];
  const house = (x, y, i, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-24" y="-34" width="48" height="36" rx="5" fill="#fff"/><path d="M8 -34h16v31a5 5 0 0 1 -5 5h-11z" fill="#c9f3ec"/><path d="M-32 -30L-4 -58a6 6 0 0 1 8 0L32 -30z" fill="${roof[i % 5]}" stroke="${roof[i % 5]}" stroke-width="6" stroke-linejoin="round"/><rect x="-10" y="-20" width="14" height="22" rx="7" fill="${C.ink}"/></g>`;
  const f = (x, y, o) => face(x, y, { blink: false, ...o });
  const win = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) / 3}" fill="${c}"/>`;
  const put = (x, y, s, body, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;

  // 地标：原点在底边中点，往上画
  const pearl = `<g fill="#d93a80"><path d="M-14 -90L-62 6h22L4 -80zM14 -90L62 6H40L-4 -80z"/></g><rect x="-12" y="-300" width="24" height="306" rx="8" fill="#ffb3d3"/><rect x="2" y="-300" width="10" height="306" fill="#ff8fbf"/><rect x="-4" y="-420" width="8" height="90" rx="4" fill="#ff8fbf"/>${solid(el('circle', 'cx="0" cy="-326" r="18"'), C.pink, '#d93a80', -5, -4)}${solid(el('circle', 'cx="0" cy="-262" r="34"'), C.pink, '#d93a80', -8, -7)}${gloss(-14, -276, -35, 8, 4)}${solid(el('circle', 'cx="0" cy="-116" r="66"'), C.pink, '#d93a80', -12, -10)}${gloss(-32, -146)}${f(-2, -122, { mood: 'laugh', look: [-3, 1], s: 0.95 })}`;
  const opener = `${solid(path('M-54 4L-44 -330q2 -16 18 -16h64q16 0 16 16L58 4q0 6 -6 6h-100q-6 0 -6 -6z'), C.blue, '#1c3fd0', -20, 0)}<path d="M-24 -322h48l-7 44h-34z" fill="#62e3d1"/>${f(-4, -196, { mood: 'smirk', look: [-3, 1] })}<g fill="#7f9aff"><rect x="-34" y="-110" width="60" height="9" rx="4"/><rect x="-36" y="-84" width="64" height="9" rx="4"/><rect x="-38" y="-58" width="68" height="9" rx="4"/></g>`;
  const twist = `${solid(path('M-58 4C-66 -140 -44 -300 -26 -400q6 -26 34 -34q26 -4 28 24C46 -300 68 -140 60 4q0 6 -6 6h-106q-6 0 -6 -6z'), C.purple, '#5a30d8', -18, 0)}<path d="M20 -424C-10 -300 60 -200 34 8" fill="none" stroke="#b39bff" stroke-width="10" stroke-linecap="round"/>${f(-14, -262, { mood: 'wow', look: [-3, 2], s: 0.9 })}`;
  const jinmao = `${solid(path('M-44 8v-130h10v-60h10v-46h10v-34h28v34h10v46h10v60h10V8z'), '#ffb14d', '#f08c00', -14, 0)}<rect x="-3" y="-318" width="6" height="50" rx="3" fill="#f08c00"/>${f(-2, -104, { mood: 'zen', s: 0.72 })}<g fill="#fff1d6"><rect x="-26" y="-52" width="50" height="8" rx="4"/><rect x="-26" y="-32" width="50" height="8" rx="4"/></g>`;
  const customs = `${solid(path('M-96 8v-108a10 10 0 0 1 10 -10h172a10 10 0 0 1 10 10v108z'), '#fff1d6', '#ecc98f', -14, 0)}<g fill="#ecc98f">${[-76, -44, -12, 20, 52].map((x) => `<rect x="${x}" y="-80" width="16" height="88" rx="8"/>`).join('')}</g>${solid(path('M-46 -106v-130h92v130z'), '#fff1d6', '#ecc98f', -14, 0)}<path d="M-54 -232h108l-24 -30h-60z" fill="${C.red}"/><rect x="-4" y="-300" width="8" height="42" rx="4" fill="${C.ink}"/><circle cx="0" cy="-180" r="42" fill="${C.ink}"/><circle cx="0" cy="-180" r="35" fill="#fff"/>${f(0, -186, { mood: 'smile', s: 0.62, look: [3, -2] })}`;
  const temple = `<path d="M-96 8h192v-20h-192z" fill="#fff1d6"/><rect x="-74" y="-66" width="148" height="56" fill="${C.red}"/><g fill="#c9280c"><rect x="-52" y="-66" width="10" height="56"/><rect x="42" y="-66" width="10" height="56"/></g><path d="M-20 -10v-32a20 20 0 0 1 40 0v32z" fill="${C.ink}"/>${solid(path('M-122 -66q34 -8 52 -44h140q18 36 52 44q-4 12 -20 12h-204q-16 0 -20 -12z'), C.yellow, '#f5a800', 0, -10)}<rect x="-46" y="-138" width="92" height="30" fill="${C.red}"/>${solid(path('M-88 -134q30 -8 44 -44h88q14 36 44 44q-4 12 -18 12h-140q-14 0 -18 -12z'), C.yellow, '#f5a800', 0, -10)}<path d="M-6 -176q-10 -14 6 -34q16 20 6 34z" fill="${C.yellow}"/>`;
  const ding = `<path d="M-104 8l10 -50h188l10 50z" fill="#fff"/><path d="M62 8l-4 -50h36l10 50z" fill="#d6dcf5"/><path d="M-58 -146v-22a24 24 0 0 1 48 0v22M10 -146v-22a24 24 0 0 1 48 0v22" fill="none" stroke="#1c3fd0" stroke-width="15"/>${solid(path('M-82 -138h164l-12 100h-140z'), C.blue, '#1c3fd0', -14, 0)}<rect x="-94" y="-152" width="188" height="26" rx="13" fill="#7f9aff"/>${f(-4, -92, { mood: 'tongue', s: 0.86 })}`;
  const gate = `${solid(path('M-86 8v-156h172v156z'), '#ff7a50', '#d9502a', -14, 0)}<path d="M-98 -140h196l-22 -26h-34q-42 -46 -84 0h-34z" fill="#fff1d6"/><path d="M-50 8v-106h100v106z" fill="#fff1d6"/><rect x="-38" y="-88" width="76" height="96" fill="${C.ink}"/><rect x="-1.500" y="-88" width="3" height="96" fill="#55555f"/><circle cx="-12" cy="-36" r="6" fill="${C.yellow}"/><circle cx="12" cy="-36" r="6" fill="${C.yellow}"/>`;
  const wukang = `${solid(path('M-132 8L-116 -176q2 -14 16 -14h170q46 0 56 40L148 8z'), '#e8804f', '#bb5629', -12, 0)}<g fill="#fff1d6"><path d="M-114 -196h196q36 2 48 34h-244z"/><path d="M-134 -20h280l4 28h-286z"/></g><g fill="#fff1d6">${[-92, -56, -20].map((x) => [-142, -96, -56].map((y) => win(x, y, 20, 28, '#fff1d6')).join('')).join('')}</g>${f(78, -104, { mood: 'grin', look: [3, 1], s: 0.96 })}`;
  const garden = `<path d="M-84 8h168v-14h-168z" fill="#fff"/><g fill="${C.red}"><rect x="-64" y="-66" width="14" height="62"/><rect x="50" y="-66" width="14" height="62"/><rect x="-22" y="-66" width="12" height="62"/><rect x="10" y="-66" width="12" height="62"/></g><path d="M-112 -86q8 18 28 10q22 -8 38 -34h92q16 26 38 34q20 8 28 -10q0 34 -34 34h-156q-34 0 -34 -34z" fill="${C.ink}"/><rect x="-38" y="-138" width="76" height="28" fill="${C.red}"/><path d="M-78 -146q22 2 40 -34q20 -8 38 -26q18 18 38 26q18 36 40 34q-4 20 -22 20h-112q-18 0 -22 -20z" fill="${C.ink}"/>`;
  const bun = (mood) => `${solid(path('M0 -112c18 0 18 14 30 20c36 12 56 40 56 66c0 28 -30 36 -86 36s-86 -8 -86 -36c0 -26 20 -54 56 -66c12 -6 12 -20 30 -20z'), '#fff', '#d6eee9', -6, -8)}<path d="M-16 -88q-8 16 -28 26M16 -88q8 16 28 26M0 -88v20" fill="none" stroke="#c3e2dc" stroke-width="6" stroke-linecap="round"/>${f(0, -44, { mood, s: 0.86 })}`;
  const arch = `<path d="M-150 10Q0 -190 150 10" fill="none" stroke="${C.red}" stroke-width="18" stroke-linecap="round"/><g stroke="${C.red}" stroke-width="5">${[-90, -60, -30, 0, 30, 60, 90].map((x) => `<path d="M${x} ${r1(-90 + (x / 150) ** 2 * 100 + 4)}V-6"/>`).join('')}</g><rect x="-190" y="-14" width="380" height="22" rx="11" fill="#fff"/>`;
  const ferry = `<path d="M-70 -16h140q-8 38 -34 38h-72q-26 0 -34 -38z" fill="${C.red}"/><rect x="-48" y="-46" width="92" height="32" rx="8" fill="#fff"/><rect x="-26" y="-72" width="50" height="28" rx="8" fill="${C.blue}"/><g fill="${C.ink}"><circle cx="-28" cy="-30" r="6"/><circle cx="-4" cy="-30" r="6"/><circle cx="20" cy="-30" r="6"/></g>${line('M-96 28q14 -10 28 0t28 0t28 0t28 0t28 0', 7, '#fff')}`;
  const swim = (body) => `${at(-60, -96, 0.6, body)}<ellipse cx="0" cy="0" rx="70" ry="24" fill="#fff"/><g fill="${C.red}"><path d="M-70 0a70 24 0 0 0 22 17l12 -14a44 12 0 0 1 -12 -6zM70 0a70 24 0 0 1 -22 17l-12 -14a44 12 0 0 0 12 -6z"/></g><ellipse cx="0" cy="-5" rx="42" ry="10" fill="#ffb81f"/>`;

  const park = `<ellipse cx="690" cy="1092" rx="172" ry="80" fill="#b9ec4a"/><ellipse cx="690" cy="1084" rx="156" ry="68" fill="#d2f76a"/>`;
  const scatter = [[60, 700, 0], [96, 714, 1], [240, 936, 3], [60, 936, 2], [440, 1090, 3], [486, 1086, 0], [650, 1340, 3], [700, 1336, 2], [880, 1360, 0], [930, 1366, 4], [60, 1500, 1], [110, 1506, 3], [260, 1500, 0], [310, 1506, 2], [480, 1500, 4], [712, 1520, 0], [90, 540, 4], [50, 536, 0], [690, 236, 0], [960, 250, 3], [1010, 246, 1], [240, 200, 2], [290, 196, 3], [1300, 1180, 0], [1350, 1186, 2], [1320, 1480, 1], [1370, 1486, 4], [640, 712, 2], [690, 716, 1], [110, 60, 0], [700, 60, 4], [980, 40, 2], [1300, 200, 4], [1350, 196, 1]]
    .map(([x, y, i]) => house(x, y, i, 0.92)).join('');
  const trees = [[120, 830, 0], [60, 846, 2], [372, 1090, 1], [90, 1330, 1], [300, 1260, 0], [500, 1240, 2], [400, 1500, 1], [560, 1500, 0], [830, 1500, 1], [820, 1240, 0], [900, 1270, 2], [980, 1330, 1], [340, 560, 2], [200, 90, 1], [352, 226, 0], [480, 220, 2], [760, 260, 1], [900, 220, 0], [1060, 190, 1], [1180, 200, 2], [1060, 860, 1], [1110, 910, 0], [1290, 1050, 2], [1340, 1060, 1], [1230, 1400, 0], [1190, 1530, 1], [1340, 1620, 2]]
    .map(([x, y, c], i) => tree(x, y, 0.8 + (i % 3) * 0.1, c)).join('');
  const parkTrees = [[552, 1040, 1], [590, 1000, 0], [540, 1120, 2]].map(([x, y, c]) => tree(x, y, 1, c)).join('');

  save('map', W, H, [
    blocks, roads, park, beer(creek, 46, 26), beer(river, 128, 40),
    put(1000, 1490, 0.94, arch, 28),
    scatter, trees, parkTrees,
    put(240, 700, 0.94, temple), put(664, 580, 0.84, ding, -4), put(820, 600, 0.8, customs, 3),
    put(1334, 700, 0.84, twist, 4), put(1236, 700, 0.84, opener, -3), put(1112, 720, 0.94, pearl, -5), put(1184, 822, 0.8, jinmao, 4),
    put(880, 1100, 0.8, gate, 3), put(810, 868, 0.8, garden, -3), put(652, 838, 0.5, bun('laugh'), 6),
    put(150, 1252, 0.86, wukang, -2),
    // 在街上晃的酒搭子
    at(392, 1330, 0.42, M.cherry({ mood: 'laugh', blink: false }), -10), at(640, 1470, 0.42, M.berry({ mood: 'smile', blink: false }), 8), at(1270, 820, 0.42, M.lemon({ mood: 'tongue', blink: false }), -6), at(200, 330, 0.4, M.mint({ mood: 'zen', blink: false }), 8), at(560, 150, 0.42, M.beer({ mood: 'grin', blink: false }), -8),
    put(944, 730, 0.6, ferry, -6), put(1122, 1210, 0.86, swim(M.orange({ mood: 'zen', blink: false })), 8), put(1196, 346, 0.72, swim(M.ice({ mood: 'smile', blink: false })), -8),
  ].join(''));

  // 两家店单独成图，页面上会跳、能点。
  const slabs = [[C.red, '#c9280c', 0], [C.yellow, '#f5a800', 10], [C.blue, '#1c3fd0', -8], [C.pink, '#d93a80', 8], [C.purple, '#5a30d8', -10], ['#fff', '#d6dcf5', 4]];
  const ins = `<ellipse cx="170" cy="352" rx="150" ry="20" fill="#93c41a"/>${slabs.map(([a, b, o], i) => solid(el('rect', `x="${70 + o + i * 5}" y="${300 - i * 45}" width="${200 - i * 10}" height="48" rx="18"`), a, b, -12, -6)).join('')}<path d="M146 350v-26a24 24 0 0 1 48 0v26z" fill="${C.ink}"/>${face(168, 176, { s: 1.1, mood: 'laugh', look: [2, 1] })}<path d="M172 82V20" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/><path d="M174 18q26 -14 50 2v34q-24 -16 -50 -2z" fill="${C.red}"/><path d="M262 226c60 0 66 40 34 58s-26 60 26 66" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round"/><path d="M262 226c60 0 66 40 34 58s-26 60 26 66" fill="none" stroke="${C.lime}" stroke-width="14" stroke-linecap="round"/>${burst(46, 120, 9, 24, 6, C.yellow)}${burst(300, 130, 7, 18, 6, '#fff')}`;
  save('bar-ins', 350, 380, ins);
  const rong = `<ellipse cx="170" cy="352" rx="146" ry="18" fill="#17ab98"/>${solid(el('rect', 'x="50" y="206" width="240" height="146" rx="16"'), '#fff1d6', '#ecc98f', -16, 0)}<rect x="36" y="194" width="268" height="24" rx="12" fill="${C.ink}"/><path d="M146 352v-52a24 24 0 0 1 48 0v52z" fill="${C.ink}"/><circle cx="182" cy="322" r="5" fill="${C.yellow}"/>${win(76, 244, 46, 56, C.yellow)}${win(218, 244, 46, 56, C.yellow)}<path d="M99 244v56M241 244v56" stroke="#ecc98f" stroke-width="6"/><g><rect x="66" y="184" width="18" height="18" rx="6" fill="#c98639"/><rect x="256" y="184" width="18" height="18" rx="6" fill="#c98639"/>${solid(path('M74 118a40 40 0 0 1 40 -52h112a40 40 0 0 1 40 52v50h-192z'), C.red, '#c9280c', -8, -10)}${solid(path('M40 112a25 25 0 0 1 50 0v28h160v-28a25 25 0 0 1 50 0v58a20 20 0 0 1 -20 20h-220a20 20 0 0 1 -20 -20z'), '#ff6a4d', '#d93816', -6, -8)}${face(170, 96, { s: 1.12, mood: 'grin', look: [-2, 1] })}</g><g transform="rotate(28 300 70)"><rect x="291" y="66" width="18" height="70" rx="9" fill="${C.ink}"/><circle cx="300" cy="52" r="24" fill="#c9cfdc"/><rect x="274" y="60" width="52" height="11" rx="5" fill="${C.yellow}"/></g><path d="M34 52v-34l26 -8v34" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/><circle cx="26" cy="54" r="10" fill="${C.ink}"/><circle cx="52" cy="46" r="10" fill="${C.ink}"/>`;
  save('bar-rong', 350, 380, rong);
}

// ---------------------------------------------------------------- 功能图标（48×48，实心）
const icon = (name, body, color = C.ink) => writeFileSync(`${OUT}i-${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96" fill="${color}">${body}</svg>`);
const I = {
  pin: '<path fill-rule="evenodd" d="M24 3a17 17 0 0 1 17 17c0 12 -11 19 -17 26c-6 -7 -17 -14 -17 -26a17 17 0 0 1 17 -17zm0 10a7 7 0 1 0 0 14a7 7 0 0 0 0 -14z"/>',
  clock: '<path fill-rule="evenodd" d="M24 3a21 21 0 1 1 0 42a21 21 0 0 1 0 -42zm-3 9v13.500l9 6.500l3.500 -4.800l-6.500 -4.700v-10.500z"/>',
  sofa: '<path d="M10 8h28a5 5 0 0 1 5 5v5a7 7 0 0 0 -7 7v3h-24v-3a7 7 0 0 0 -7 -7v-5a5 5 0 0 1 5 -5zM5 21a4 4 0 0 1 4 4v7h30v-7a4 4 0 0 1 8 0v10a5 5 0 0 1 -5 5v3h-6v-3h-24v3h-6v-3a5 5 0 0 1 -5 -5v-10a4 4 0 0 1 4 -4z"/>',
  back: '<path d="M30 8L14 24l16 16" fill="none" stroke="#111114" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
  x: '<path d="M10 10l28 28M38 10l-28 28" fill="none" stroke="#111114" stroke-width="8" stroke-linecap="round"/>',
  go: '<path d="M18 8l16 16l-16 16" fill="none" stroke="#111114" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
};
for (const [k, v] of Object.entries(I)) icon(k, v);
