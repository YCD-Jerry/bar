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
  return `<g transform="translate(${cx} ${cy}) scale(${s})">${eye(-g, mood === 'zen')}${eye(g, mood === 'zen' || mood === 'tongue')}${mood === 'none' ? '' : mouths[mood] || mouths.smile}</g>`;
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

// ---------------------------------------------------------------- 第二批游戏
/** 朝下指的手：食指上有脸。原点在 200×200 的角色框里，指尖在最下面。 */
const pointer = (skin, shade, nail, sleeve, f) => `<rect x="40" y="-70" width="120" height="74" rx="20" fill="${sleeve}"/>${cap(108, 24, 34, 70, shade, 0)}${cap(80, 28, 34, 78, shade, 0)}${solid(path('M44 -6h112v40a34 34 0 0 1 -34 34h-10v-4h-6v98a28 28 0 0 1 -56 0z'), skin, shade, -8, 0)}<path d="M62 156a16 13 0 0 0 32 0v-8h-32z" fill="${nail}"/>${face(78, 66, { s: 0.8, gap: 32, ...f })}`;
const P = [['#ffd9b8', '#f5b98c', C.red, C.purple, { mood: 'smirk', look: [2, 3] }], ['#c98a5b', '#a86c40', C.yellow, C.lime, { mood: 'laugh', look: [0, 3] }], ['#f2bd92', '#dd9a68', C.blue, C.pink, { mood: 'wow', look: [-2, 3] }]];
P.forEach((a, i) => save(`point-${'abc'[i]}`, 130, 270, at(-35, 76, 1, pointer(...a))));
save('game-likely', 240, 240, `${at(4, 84, 0.62, pointer(...P[0]), -15)}${at(110, 84, 0.62, pointer(...P[2]), 15)}${at(54, 96, 0.68, pointer(...P[1]))}`);

/** 一口闷小杯：赌注用它来数。 */
const shot = (f, liquid = C.yellow, shade = '#f5a800') => `<path d="M34 22h132l-18 146a18 18 0 0 1 -18 16h-60a18 18 0 0 1 -18 -16z" fill="#fff"/>${solid(path('M46 62h108l-12 98a10 10 0 0 1 -10 9h-64a10 10 0 0 1 -10 -9z'), liquid, shade, -10, 0)}${gloss(66, 40, -80, 12, 5)}${face(100, 104, f)}`;
save('shot', 200, 200, shot({ mood: 'smile' }));
save('shot-sweat', 200, 200, `${shot({ mood: 'wave', look: [0, -3] }, C.red, '#c9280c')}<path d="M176 40q16 22 0 32q-16 -10 0 -32z" fill="#5cc8ff"/>`);
const flame = (f) => `${solid(path('M104 8c10 34 58 54 58 112a62 62 0 0 1 -124 2c0 -32 18 -44 24 -72c12 6 18 16 20 28c14 -18 22 -40 22 -70z'), C.red, '#c9280c', -8, 0)}<path d="M100 92c6 18 32 28 32 56a32 32 0 0 1 -64 0c0 -26 26 -36 32 -56z" fill="${C.yellow}"/>${face(100, 140, { s: 0.86, gap: 38, ...f })}`;
save('flame', 200, 200, flame({ mood: 'smirk' }));
save('game-dare', 240, 240, `${at(94, 96, 0.72, shot({ mood: 'wave', look: [-3, -3] }, C.pink, '#d92459'), 10)}${at(-14, 24, 1, flame({ mood: 'grin', look: [4, 1] }), -8)}`);

/** 会打拍子的盆栽。 */
const plant = (f, up = 0) => `<path d="M100 120V${60 - up}" stroke="#0b7a45" stroke-width="11" stroke-linecap="round"/><path d="M100 96q-52 6 -62 -34q48 -8 62 34z" fill="#0f8a50"/><path d="M100 86q52 2 60 -38q-46 -6 -60 38z" fill="#0f8a50"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="100" cy="${14 - up}" rx="17" ry="22" transform="rotate(${a} 100 ${38 - up})" fill="${C.pink}"/>`).join('')}<circle cx="100" cy="${38 - up}" r="15" fill="${C.yellow}"/>${solid(path('M44 112h112l-12 74a14 14 0 0 1 -14 12h-60a14 14 0 0 1 -14 -12z'), '#ff8a4c', '#e0601f', -10, 0)}<rect x="34" y="104" width="132" height="26" rx="13" fill="#ffae7d"/>${face(100, 150, { s: 0.86, ...f })}`;
save('plant', 200, 210, at(0, 12, 1, plant({ mood: 'laugh' })));
const note = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}"><ellipse cx="14" cy="60" rx="16" ry="12" transform="rotate(-20 14 60)"/><path d="M22 58V4l30 -8v18l-20 5v39z"/></g>`;
save('game-garden', 240, 240, `${note(18, 50, 0.9, '#fff')}${note(188, 86, 0.8, C.ink)}${at(22, 32, 1.02, plant({ mood: 'laugh' }), 5)}`);

/** 灯泡：没想出来时是灰的，看答案时亮。 */
const bulb = (on) => `${on ? burst(100, 82, 84, 98, 12, '#fff6b8') : ''}<rect x="74" y="142" width="52" height="42" rx="12" fill="${C.ink}"/><path d="M76 158h48M78 172h44" stroke="#fff" stroke-width="5" opacity=".5"/>${solid(path('M100 14a66 66 0 0 1 38 120q-8 6 -8 16h-60q0 -10 -8 -16a66 66 0 0 1 38 -120z'), on ? C.yellow : '#fff', on ? '#f5a800' : '#ffc9de', -12, -6)}${gloss(66, 48)}${face(100, 84, on ? { mood: 'laugh' } : { mood: 'flat', look: [3, -4] })}`;
save('bulb-off', 220, 220, at(10, 22, 1, bulb(false)));
save('bulb-on', 220, 220, at(10, 22, 1, bulb(true)));
save('game-riddle', 240, 240, `${at(14, 24, 1.06, bulb(true), 9)}<g fill="none" stroke="${C.ink}" stroke-width="13" stroke-linecap="round"><path d="M22 74q-2 -30 24 -30t20 26q-2 14 -20 20v12"/></g><circle cx="46" cy="122" r="8.500" fill="${C.ink}"/>`);

const bubble = (x, y, s, fill, f, tail = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M${50 + tail * 20} 88l${tail * 34} 40l${tail * -2} -52z" fill="${fill}"/><circle cx="60" cy="56" r="54" fill="${fill}"/>${face(60, 48, { s: 1.1, gap: 40, ...f })}</g>`;
save('game-emoji', 240, 240, `${bubble(112, 18, 0.92, C.pink, { mood: 'wow' })}${bubble(10, 46, 0.98, '#fff', { mood: 'laugh' })}${bubble(98, 112, 1, C.purple, { mood: 'tongue' })}`);

save('game-flag', 240, 240, `<rect x="40" y="22" width="13" height="212" rx="6.500" fill="${C.ink}"/><circle cx="46.500" cy="22" r="13" fill="${C.yellow}"/>${solid(path('M53 40q44 -22 84 0t84 0v112q-44 22 -84 0t-84 0z'), '#fff', '#c9d4ff', 0, -10, `<path d="M53 40q44 -22 84 0t84 0v34q-44 22 -84 0t-84 0z" fill="${C.pink}"/>`)}${face(138, 104, { s: 1.15, mood: 'grin' })}`);

/** 皇冠樱桃：说了算的那位。 */
const crown = `<path d="M44 74l-10 -62l36 26l30 -38l30 38l36 -26l-10 62z" fill="${C.yellow}" stroke="${C.yellow}" stroke-width="8" stroke-linejoin="round"/><path d="M42 62h116l-2 14h-112z" fill="#f5a800"/><circle cx="100" cy="46" r="8" fill="${C.pink}"/>`;
const boss = (f) => `${at(0, 26, 1, M.berry({ mood: 'smirk', look: [3, 1], ...f }))}${at(2, -6, 0.98, crown, -6)}`;
save('mate-boss', 200, 236, at(0, 14, 1, boss()));
save('game-boss', 240, 240, `${at(120, 118, 0.6, M.ice({ mood: 'wow', look: [-4, -3] }))}${at(-6, 36, 0.98, boss())}`);

// 转盘盘面：八格，第一格中心在正上方，转盘上的字由页面写
const slice = (i, fill) => { const p = (a) => `${(200 + 196 * Math.sin(a)).toFixed(1)} ${(200 - 196 * Math.cos(a)).toFixed(1)}`; const q = Math.PI / 8; return `<path d="M200 200L${p((2 * i - 1) * q)}A196 196 0 0 1 ${p((2 * i + 1) * q)}Z" fill="${fill}"/>`; };
const WHEEL = [C.yellow, '#fff', C.lime, C.pink, C.yellow, '#fff', C.lime, C.pink];
const disc = `<circle cx="200" cy="200" r="200" fill="${C.ink}"/>${WHEEL.map((c, i) => slice(i, c)).join('')}`;
save('wheel', 400, 400, disc);
save('wheel-hub', 200, 212, at(0, 12, 1, `<path d="M100 -6l26 46h-52z" fill="${C.ink}" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/><circle cx="100" cy="106" r="84" fill="${C.ink}"/>${solid(el('circle', 'cx="100" cy="106" r="70"'), '#fff', '#c9d4ff', -8, -8)}${face(100, 98, { s: 1.2, mood: 'laugh' })}`));
save('game-wheel', 240, 240, `<g transform="translate(14 22) scale(.53)">${disc}</g><path d="M120 44l-15 -30h30z" fill="${C.ink}" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/><circle cx="120" cy="128" r="40" fill="#fff"/>${face(120, 121, { s: 0.74, mood: 'laugh' })}`);
/** 躺着转的酒瓶，瓶口朝上。 */
save('bottle', 160, 440, `${solid(path('M56 10h48v110q44 26 44 84v196a32 32 0 0 1 -32 32h-72a32 32 0 0 1 -32 -32v-196q0 -58 44 -84z'), '#18b56b', '#0b7a45', -14, 0)}<rect x="50" y="4" width="60" height="38" rx="12" fill="${C.red}"/><rect x="12" y="236" width="136" height="124" fill="#fff"/><path d="M36 190q4 -30 20 -42" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none" opacity=".6"/>${face(80, 288, { s: 1.15, mood: 'wow', look: [0, -4] })}`);

save('game-sign', 240, 240, `${solid(el('rect', 'x="22" y="12" width="196" height="108" rx="26" transform="rotate(-5 120 66)"'), '#fff', '#dfe3ec', 0, -10)}<g transform="rotate(-5 120 66)" fill="${C.ink}"><path d="M52 44h54v14h-54zM52 72h36v14h-36z"/>${burst(166, 66, 16, 32, 8, C.red)}</g><path d="M62 118l10 50M178 108l-6 60" stroke="${C.ink}" stroke-width="13" stroke-linecap="round"/>${at(38, 96, 0.82, M.fizz({ mood: 'laugh', look: [0, -4] }))}`);

// ---------------------------------------------------------------- 狼人杀的身份（200×210）。不用酒搭子的造型，免得和玩家头像混
const before = uid; // 编号用完还回去，后面的图不用跟着全部重画
const tiara = (x, y, s, fill = C.yellow) => `<path d="M0 34l-4 -34l20 15l14 -23l14 23l20 -15l-4 34z" transform="translate(${x} ${y}) scale(${s})" fill="${fill}" stroke="${fill}" stroke-width="6" stroke-linejoin="round"/>`;
const wolfHead = (fur, shade, muzzle, f, more = '') => `<path d="M34 92l-8 -78q34 10 52 44zM166 92l8 -78q-34 10 -52 44z" fill="${shade}"/><path d="M42 74l-4 -40q16 8 26 24zM158 74l4 -40q-16 8 -26 24z" fill="${C.pink}"/>${solid(path('M100 38c46 0 72 28 74 66l22 22l-24 4l10 24l-28 -4c-12 24 -32 38 -54 38s-42 -14 -54 -38l-28 4l10 -24l-24 -4l22 -22c2 -38 28 -66 74 -66z'), fur, shade, -10, -8)}<ellipse cx="100" cy="140" rx="42" ry="33" fill="${muzzle}"/><path d="M86 118h28q-2 16 -14 16t-14 -16z" fill="${C.ink}"/>${face(100, 88, { gap: 54, mood: 'none', ...f })}<path d="M74 144q26 18 52 0" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><path d="M80 148l4 14l8 -10zM120 148l-4 14l-8 -10z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>${more}`;
const R = {
  wolf: () => wolfHead('#8d86b8', '#655d93', '#d9d5f0', { look: [3, 1] }),
  king: () => wolfHead('#e2574c', '#b0352c', '#ffd9cf', { look: [-3, 1] }, tiara(66, 8, 1.1)),
  white: () => wolfHead('#ffffff', '#c3cbe0', '#e8ecf7', { look: [0, -3] }, burst(100, 40, 10, 25, 5, C.red)),
  villager: () => `${solid(path('M100 56c50 0 78 34 78 78s-30 62 -78 62s-78 -18 -78 -62s28 -78 78 -78z'), '#f0b36b', '#cf8a3e')}${face(100, 124, { mood: 'smile' })}<ellipse cx="100" cy="72" rx="96" ry="19" fill="#f5c93b"/><path d="M50 68q2 -56 50 -56t50 56q-50 16 -100 0z" fill="#ffe07a"/><path d="M50 58q50 16 100 0v12q-50 14 -100 0z" fill="${C.red}"/>`,
  seer: () => `<path d="M46 168h108l14 34h-136z" fill="#f5a800" stroke="#f5a800" stroke-width="8" stroke-linejoin="round"/><path d="M44 170h112v12h-112z" fill="${C.yellow}"/>${solid(el('circle', 'cx="100" cy="94" r="82"'), '#8f6bff', '#5f34e0')}<path d="M40 76a64 64 0 0 1 30 -36" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".75"/>${burst(150, 50, 6, 17, 4, C.yellow)}${burst(52, 132, 4, 11, 4, '#fff')}${face(100, 92, { mood: 'wow', look: [0, -3] })}`,
  witch: () => `${solid(path('M74 78h52v28c34 12 52 34 52 58c0 26 -20 36 -44 36h-68c-24 0 -44 -10 -44 -36c0 -24 18 -46 52 -58z'), '#4fd08a', '#1f9a5c', -12, -4)}<circle cx="46" cy="172" r="7" fill="#fff" opacity=".6"/><circle cx="60" cy="184" r="4" fill="#fff" opacity=".6"/>${face(100, 138, { mood: 'smirk', look: [3, 0] })}<ellipse cx="100" cy="82" rx="78" ry="15" fill="#46289e"/><path d="M58 78q22 -40 26 -74q36 -4 66 30l-24 -4q8 26 16 48q-42 14 -84 0z" fill="#5f34e0"/><path d="M60 66q40 14 78 0l4 12q-42 14 -86 0z" fill="${C.yellow}"/>`,
  hunter: () => `${solid(path('M100 50c48 0 76 32 76 76s-28 72 -76 72s-76 -28 -76 -72s28 -76 76 -76z'), '#a9693c', '#7d4622')}<path d="M34 150q66 40 132 0q-10 48 -66 48t-66 -48z" fill="#e2b27c"/>${face(100, 120, { mood: 'flat', look: [4, 0] })}<path d="M160 60q8 -44 34 -52q2 40 -20 62z" fill="${C.red}"/><path d="M8 84q92 -34 184 0q-8 14 -30 12q-62 -18 -124 0q-22 2 -30 -12z" fill="#0b7a45"/><path d="M46 76q4 -56 54 -56t54 56q-54 -18 -108 0z" fill="#18a45c"/>`,
  guard: () => `${solid(path('M100 8q36 26 84 24v66c0 52 -38 86 -84 106c-46 -20 -84 -54 -84 -106v-66q48 2 84 -24z'), '#4aa3ff', '#1d6fe0', -12, -6)}<path d="M100 34q26 18 60 18v46c0 38 -26 62 -60 78c-34 -16 -60 -40 -60 -78v-46q34 0 60 -18z" fill="#fff"/><path d="M100 34q26 18 60 18v46h-60zM100 98v78c-34 -16 -60 -40 -60 -78z" fill="#bfe0ff"/>${face(100, 100, { mood: 'flat', look: [0, 1] })}`,
  idiot: () => `<path d="M100 66c-18 -44 -58 -54 -84 -36c14 6 16 30 14 58zM100 66c18 -44 58 -54 84 -36c-14 6 -16 30 -14 58z" fill="${C.pink}"/><path d="M66 74q8 -52 34 -68q26 16 34 68z" fill="${C.yellow}"/><circle cx="17" cy="33" r="13" fill="${C.yellow}"/><circle cx="183" cy="33" r="13" fill="${C.yellow}"/><circle cx="100" cy="15" r="13" fill="${C.pink}"/>${solid(path('M100 60c46 0 74 28 74 70s-28 68 -74 68s-74 -26 -74 -68s28 -70 74 -70z'), '#ffb3d1', '#f57fae')}<path d="M28 98q72 -44 144 0l-2 -22q-70 -36 -140 0z" fill="#d6307a"/><circle cx="54" cy="150" r="11" fill="${C.pink}"/><circle cx="146" cy="150" r="11" fill="${C.pink}"/>${face(100, 126, { mood: 'tongue' })}`,
  knight: () => `<path d="M108 40q-4 -36 42 -36q36 4 40 60q-22 -26 -44 -14z" fill="${C.red}"/>${solid(path('M100 26c46 0 72 32 72 76v62c0 24 -30 38 -72 38s-72 -14 -72 -38v-62c0 -44 26 -76 72 -76z'), '#d5dbe8', '#98a3bb', -14, 0)}<path d="M36 86h128v40h-128z" fill="${C.ink}" stroke="${C.ink}" stroke-width="12" stroke-linejoin="round"/>${face(100, 108, { mood: 'none', gap: 50, look: [2, 0] })}<g stroke="#7a86a1" stroke-width="7" stroke-linecap="round"><path d="M74 152v28M100 152v32M126 152v28"/></g><path d="M50 62q12 -18 32 -24" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>`,
};
for (const [k, draw] of Object.entries(R)) save(`role-${k}`, 200, 210, draw());
const moonShape = path('M128 12a92 92 0 1 0 64 134a78 78 0 0 1 -64 -134z');
const moon = (f = {}) => `${solid(moonShape, C.yellow, '#f5a800', -8, -8)}${face(66, 118, { s: 0.95, gap: 40, mood: 'smile', ...f })}`;
save('moon', 220, 220, `${moon({ mood: 'zen' })}${burst(168, 52, 6, 17, 4, '#fff')}${burst(196, 92, 4, 10, 4, '#fff')}`);
save('sun', 220, 220, `${burst(110, 110, 80, 106, 12, '#ff8a1f')}${solid(el('circle', 'cx="110" cy="110" r="70"'), '#fff', '#ffe9a8')}${face(110, 104, { s: 1.15, mood: 'laugh' })}`);
save('badge', 200, 200, `${burst(100, 100, 46, 88, 5, '#f5a800')}${burst(96, 95, 44, 84, 5, C.yellow)}${face(97, 94, { s: 0.8, gap: 36, mood: 'grin' })}`);
save('game-wolf', 240, 240, `<circle cx="172" cy="66" r="58" fill="${C.yellow}"/><circle cx="188" cy="50" r="9" fill="#f5a800"/><circle cx="162" cy="34" r="6" fill="#f5a800"/>${at(26, 62, 0.86, R.wolf(), -5)}`);
uid = before;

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
  // 齿轮：八个圆头齿
  gear: `${Array.from({ length: 4 }, (_, i) => `<rect x="18.500" y="2" width="11" height="44" rx="4" transform="rotate(${i * 45} 24 24)"/>`).join('')}<path fill-rule="evenodd" d="M24 8a16 16 0 0 1 0 32a16 16 0 0 1 0 -32z"/><circle cx="24" cy="24" r="7" fill="#fff"/>`,
  back: '<path d="M30 8L14 24l16 16" fill="none" stroke="#111114" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
  x: '<path d="M10 10l28 28M38 10l-28 28" fill="none" stroke="#111114" stroke-width="8" stroke-linecap="round"/>',
  go: '<path d="M18 8l16 16l-16 16" fill="none" stroke="#111114" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
};
for (const [k, v] of Object.entries(I)) icon(k, v);

// 酒鬼地图的画在 gen-map.mjs，共用这里的画法
export { face, solid, el, path, gloss, save, at, burst, cupPath, cap, M };
