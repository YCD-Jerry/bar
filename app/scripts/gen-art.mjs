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

// ---------------------------------------------------------------- 功能图标（48×48，实心）
const icon = (name, body, color = C.ink) => writeFileSync(`${OUT}i-${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96" fill="${color}">${body}</svg>`);
const I = {
  pin: '<path fill-rule="evenodd" d="M24 3a17 17 0 0 1 17 17c0 12 -11 19 -17 26c-6 -7 -17 -14 -17 -26a17 17 0 0 1 17 -17zm0 10a7 7 0 1 0 0 14a7 7 0 0 0 0 -14z"/>',
  clock: '<path fill-rule="evenodd" d="M24 3a21 21 0 1 1 0 42a21 21 0 0 1 0 -42zm-3 9v13.500l9 6.500l3.500 -4.800l-6.500 -4.700v-10.500z"/>',
  sofa: '<path d="M10 8h28a5 5 0 0 1 5 5v5a7 7 0 0 0 -7 7v3h-24v-3a7 7 0 0 0 -7 -7v-5a5 5 0 0 1 5 -5zM5 21a4 4 0 0 1 4 4v7h30v-7a4 4 0 0 1 8 0v10a5 5 0 0 1 -5 5v3h-6v-3h-24v3h-6v-3a5 5 0 0 1 -5 -5v-10a4 4 0 0 1 4 -4z"/>',
  back: '<path d="M30 8L14 24l16 16" fill="none" stroke="#111114" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
  go: '<path d="M18 8l16 16l-16 16" fill="none" stroke="#111114" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
};
for (const [k, v] of Object.entries(I)) icon(k, v);
// 地图点位：有局的店是扎啤，没局的是小白点。同样由 gen-tabs.sh 转成 static/map/*.png。
const drop = (fill) => `<path d="M100 246c-22 -30 -90 -66 -90 -144a90 90 0 0 1 180 0c0 78 -68 114 -90 144z" fill="${fill}"/>`;
writeFileSync(`${OUT}p-pin-on.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250" width="96" height="120">${drop(C.ink)}<circle cx="100" cy="102" r="76" fill="${C.yellow}"/>${at(34, 34, 0.68, M.beer({ mood: 'laugh', blink: false }))}</svg>`);
writeFileSync(`${OUT}p-pin.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250" width="96" height="120">${drop(C.ink)}<circle cx="100" cy="102" r="38" fill="#fff"/></svg>`);

// tabBar 图标：未选中灰、选中墨黑带一块颜色。小程序只收 PNG，由 gen-tabs.sh 转成 static/tab/*.png。
const T = {
  party: (a, b) => `<ellipse cx="24" cy="27" rx="15" ry="11" fill="${a}"/><circle cx="24" cy="8" r="6" fill="${b}"/><circle cx="7" cy="17" r="5.500" fill="${a}"/><circle cx="41" cy="17" r="5.500" fill="${a}"/><circle cx="12" cy="41" r="5.500" fill="${a}"/><circle cx="36" cy="41" r="5.500" fill="${a}"/>`,
  map: (a, b) => `<path d="M24 2a18 18 0 0 1 18 18c0 12 -12 19 -18 26c-6 -7 -18 -14 -18 -26a18 18 0 0 1 18 -18z" fill="${a}"/><circle cx="24" cy="20" r="8" fill="${b}"/>`,
  game: (a, b) => `<rect x="4" y="4" width="40" height="40" rx="12" fill="${a}"/><circle cx="16" cy="18" r="4.500" fill="${b}"/><circle cx="32" cy="18" r="4.500" fill="${b}"/><path d="M15 30q9 8 18 0" fill="none" stroke="${b}" stroke-width="4" stroke-linecap="round"/>`,
  mine: (a, b) => `<circle cx="24" cy="14" r="11" fill="${b === '#fff' ? a : b}"/><path d="M4 46a20 18 0 0 1 40 0z" fill="${a}"/>`,
};
const on = { party: C.red, map: C.yellow, game: C.lime, mine: C.pink };
for (const [k, f] of Object.entries(T)) {
  writeFileSync(`${OUT}t-${k}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 60 60" width="81" height="81">${f('#b4b5bf', k === 'party' ? '#b4b5bf' : '#fff')}</svg>`);
  writeFileSync(`${OUT}t-${k}-on.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 60 60" width="81" height="81">${f(C.ink, on[k])}</svg>`);
}
