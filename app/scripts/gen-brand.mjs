// 三套品牌方向的插画零件：主题色、专属符号、吉祥物。只画提案，不改线上素材。
// 提案图由 design/brand 里的页面拼出来；选定一套后再搬进 gen-art.mjs。
import { C, M, at, cap, cupPath, el, face, gloss, path, solid } from './gen-art.mjs';

export const T = {
  a: { name: '脸红', main: '#ff6a55', deep: '#0c3f31', pale: '#ffe3da', soft: '#ffb3a3', paper: '#fff6f2' },
  b: { name: '留座', main: '#5b2be0', deep: '#23104f', pale: '#e6dcff', soft: '#b79cff', pop: '#c9f24b', paper: '#f6f3ff' },
  c: { name: '瓶盖', main: '#2233ff', deep: '#0b1150', pale: '#ffd9e8', soft: '#ffb0d0', paper: '#fff5f9' },
};

// ---------------------------------------------------------------- A 脸红：两团红脸蛋
/** 两团脸蛋。x 是离中线的距离。 */
export const cheeks = (cx, cy, x, r, fill = T.a.main) => `<circle cx="${cx - x}" cy="${cy}" r="${r}" fill="${fill}"/><circle cx="${cx + x}" cy="${cy}" r="${r}" fill="${fill}"/>`;
const FLUSH = ['#ffd2c6', '#ffa796', '#ff8370', '#ff6a55', '#f5402f'];
/** 符号：白圆脸，左右各让出一团脸蛋。脸蛋和底色同色时像被咬掉两口。 */
export const xuMark = (bg = T.a.main, f = null, fill = '#fff') => `<circle cx="100" cy="100" r="80" fill="${fill}"/>${cheeks(100, 122, 74, 32, bg)}${f ? face(100, 92, { s: 1.16, gap: 46, ...f }) : ''}`;
/** 阿序的头。lv 0–4：桌上人越多，脸蛋越红。 */
export const xuHead = (f = {}, lv = 3) => `${solid(el('circle', 'cx="100" cy="100" r="80"'), '#fff', '#ffd9ce', -9, -9)}${cheeks(100, 122, 74, 32, FLUSH[lv])}<ellipse cx="14" cy="109" rx="8" ry="5" transform="rotate(-35 14 109)" fill="#fff" opacity=".75"/><ellipse cx="162" cy="109" rx="8" ry="5" transform="rotate(-35 162 109)" fill="#fff" opacity=".75"/>${face(100, 92, { s: 1.16, gap: 46, ...f })}`;
const arm = (d, c = '#fff', w = 17) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** 阿序全身，260×280。 */
export const xuBody = (pose = 'wave', f = {}, lv = 3) => {
  const g = T.a.deep;
  const arms = {
    wave: `${arm('M70 176q-30 36 -58 26', g)}${arm('M196 158q48 -20 46 -80', g)}`,
    open: `${arm('M64 158q-50 -20 -48 -72', g)}${arm('M196 158q50 -20 48 -72', g)}`,
    hip: `${arm('M66 158q-46 18 -20 46', g)}${arm('M194 158q46 18 20 46', g)}`,
  }[pose];
  const shoe = (x, k) => `<g transform="translate(${x} 0) scale(${k} 1)"><path d="M0 212v36" stroke="${g}" stroke-width="20"/><path d="M-10 236h22a22 22 0 0 1 22 22a5 5 0 0 1 -5 5h-34a5 5 0 0 1 -5 -5z" fill="${g}"/></g>`;
  return `${arms}${shoe(106, -1)}${shoe(160, 1)}${at(18, 12, 1.13, xuHead(f, lv))}`;
};

// ---------------------------------------------------------------- B 留座：一张空凳子
/** 凳子符号：一块坐垫两条腿。100×100。 */
export const stool = (fill, seat = fill) => `<path d="M26 44L16 92M74 44L84 92" stroke="${fill}" stroke-width="13" stroke-linecap="round"/><path d="M24 70h52" stroke="${fill}" stroke-width="9"/><rect x="4" y="14" width="92" height="34" rx="17" fill="${seat}"/>`;
/** 凳仔：坐垫是脸，凳腿穿鞋走路。220×280。 */
export const dengzai = (f = {}, walk = 0) => {
  const l = walk ? ['M70 104L36 236', 'M150 104L196 222'] : ['M70 104L48 240', 'M150 104L172 240'];
  const shoe = (x, y, r = 0) => `<path d="M${x - 14} ${y - 14}h28q26 2 26 24h-54z" fill="${T.b.deep}" transform="rotate(${r} ${x} ${y})"/>`;
  return `<path d="${l[0]}M${walk ? 164 : 160} 170" stroke="${T.b.pop}" stroke-width="20" stroke-linecap="round"/><path d="${l[1]}" stroke="${T.b.pop}" stroke-width="20" stroke-linecap="round"/><path d="M58 178h${walk ? 112 : 104}" stroke="#94c41d" stroke-width="13"/>${walk ? shoe(34, 250, 8) + shoe(198, 234, -16) : shoe(46, 256) + shoe(174, 256)}${solid(el('rect', 'x="6" y="14" width="208" height="112" rx="56"'), '#8a5cff', T.b.main, -8, -12)}${gloss(46, 40, -28, 16, 7)}${face(110, 58, { s: 1.12, gap: 48, ...f })}`;
};

// ---------------------------------------------------------------- C 瓶盖：二十一个齿
export const capEdge = (cx, cy, r, fill, n = 21) => {
  // 圆齿：外圈一圈小圆 + 中间的圆
  const k = ((Math.PI * r) / n) * 1.2;
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (2 * Math.PI * i) / n;
    const x = (cx + r * Math.sin(a)).toFixed(2), y = (cy - r * Math.cos(a)).toFixed(2);
    d += i ? `A${k.toFixed(2)} ${k.toFixed(2)} 0 0 1 ${x} ${y}` : `M${x} ${y}`;
  }
  return `<path d="${d}Z" fill="${fill}"/>`;
};
/** 盖仔：瓶盖脑袋，小身子。240×300。 */
export const gaizai = (f = {}, pose = 0) => `${arm(pose ? 'M92 212q-60 -4 -70 -62' : 'M92 212q-44 24 -60 2', T.c.deep)}${arm(pose ? 'M148 212q60 -4 70 -62' : 'M148 212q60 -8 66 -62', T.c.deep)}<path d="M102 246v34M138 246v34M80 284h26M134 284h26" stroke="${T.c.deep}" stroke-width="18" stroke-linecap="round"/><path d="M86 186h68l10 56a14 14 0 0 1 -14 16h-60a14 14 0 0 1 -14 -16z" fill="${T.c.deep}"/>${capEdge(120, 104, 93, '#1522c4')}<g transform="translate(-4 -5)">${capEdge(120, 104, 92, T.c.main)}</g><circle cx="117" cy="100" r="77" fill="#5a6bff"/><circle cx="117" cy="100" r="69" fill="${T.c.pale}"/><path d="M66 88a56 56 0 0 1 26 -36" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".85"/>${face(117, 98, { s: 1.2, gap: 48, ...f })}`;
