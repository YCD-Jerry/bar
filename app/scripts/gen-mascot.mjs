// 第二轮吉祥物：三只怪家伙。每只只有一处长得不对劲，不解释含义，也不共用脸。
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const L = (d, c, w, cap = 'round') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
const O = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
const g = (x, y, s, b, r = 0, fx = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s * fx} ${s})">${b}</g>`;

export const K = {
  neck: { main: '#ff5a1f', shade: '#d63f0a', bg: '#bfe6ff', ink: '#3a1408', pale: '#e4f5ff', lip: '#ff9ec4' },
  mouth: { main: '#a5f0c6', shade: '#6fd6a0', bg: '#5c0a26', ink: '#3d0418', pale: '#e2fbec', tongue: '#ff5877' },
  legs: { main: '#c9b0ff', shade: '#a583f2', bg: '#ff3d17', ink: '#2a0f5c', pale: '#ffe5dc', sun: '#ffd23f' },
};

// ---------------------------------------------------------------- 1 长脖：脖子没有尽头
/** 整条曲线里从第 a 点到第 b 点的一截，切线按整条算，接缝处不会折。 */
export const bend = (pts, a, b) => {
  let d = `M${pts[a]}`;
  for (let i = a; i < b; i++) {
    const o = pts[i - 1] || pts[i], p = pts[i], q = pts[i + 1], e = pts[i + 2] || q;
    d += `C${p[0] + (q[0] - o[0]) / 6} ${p[1] + (q[1] - o[1]) / 6} ${q[0] - (e[0] - p[0]) / 6} ${q[1] - (e[1] - p[1]) / 6} ${q}`;
  }
  return d;
};
/** 会打结的脖子：在 cuts 处切段，后一段压在前一段上面，压住的地方有一圈暗边。 */
export const rope = (pts, w, cuts = [], c = K.neck) => {
  const seg = []; let s = 0;
  for (const k of [...cuts, pts.length - 1]) { seg.push([s, k]); s = k; }
  const part = ([a, b]) => bend(pts, a, b);
  // 影子只落在被压住的那一段脖子上，用前面几段当遮罩
  const id = `r${pts.length}${Math.round(pts[0][0])}${w}`;
  return seg.map((x, i) => `${i ? `<mask id="${id}${i}" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="6000" height="6000">${seg.slice(0, i).map((y, k) => (k === i - 1 ? [y[0], y[1] - 1] : y)).filter((y) => y[1] > y[0]).map((y) => L(part(y), '#fff', w, 'butt')).join('')}</mask><g mask="url(#${id}${i})">${L(part(x), c.shade, w * 1.36, 'butt')}</g>` : ''}${L(part(x), c.main, w)}`).join('');
};
/** 长脖的头，原点在脖子末端，朝右，半径约 40。 */
export const neckHead = (lid = 0.5, c = K.neck) => {
  const eye = (x, y, r) => `${O(x, y, r, r, '#fff')}<circle cx="${x + r * 0.34}" cy="${y + r * 0.22}" r="${r * 0.42}" fill="${c.ink}"/><path d="M${x - r - 1} ${y + (lid - 0.5) * r}a${r + 1} ${r + 1} 0 0 1 ${2 * r + 2} 0z" fill="${c.shade}"/>`;
  return `${O(4, 0, 42, 36, c.main)}${eye(-6, -34, 20)}${eye(26, -30, 16)}${O(45, 0, 20, 12, c.lip)}${O(43, 17, 19, 12, c.lip)}${L('M26 9q16 -5 34 0', c.ink, 5)}`;
};
export const neckFoot = (c = K.neck) => `${L('M-24 -8v26h-18M22 -8v26h18', c.ink, 11)}${P('M-66 0a66 58 0 0 1 132 0z', c.main)}`;
/** 站着打了个结的长脖，420×460。 */
export const neckKnot = (lid) => `${g(110, 420, 1, neckFoot())}${rope([[110, 395], [100, 318], [62, 236], [72, 144], [150, 96], [220, 148], [206, 236], [130, 258], [88, 196], [128, 116], [220, 86], [312, 120], [340, 200], [286, 262], [212, 242], [204, 170], [252, 104], [296, 72]], 46, [7, 13])}${g(306, 70, 1, neckHead(lid))}`;

// ---------------------------------------------------------------- 2 头顶嘴：嘴长在头顶，舌头挂下来
export const tooth = (x, y, w, h, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#fff" transform="rotate(${r} ${x + w / 2} ${y + h})"/>`;
/** 420×460。tongue 是舌头长度。 */
export const mouthGuy = (tongue = 130, c = K.mouth, look = 0) => `${L('M150 400v34h-26M262 400v34h26', c.main, 24)}
${tooth(112, 62, 34, 46, -7)}${tooth(160, 40, 44, 62, 2)}${tooth(258, 54, 30, 48, 8)}
${P('M74 128C48 220 44 310 74 366C94 408 318 408 338 366C368 310 364 220 338 128z', c.main)}
${O(206, 126, 136, 58, c.main)}${O(206, 122, 112, 40, c.ink)}
${P(`M176 132C188 108 272 108 284 134C294 ${150 + tongue * 0.35} 280 ${150 + tongue * 0.6} 280 ${142 + tongue}a38 38 0 0 1 -76 0C204 ${150 + tongue * 0.5} 184 ${150 + tongue * 0.3} 176 132z`, c.tongue)}${L(`M236 150C244 ${150 + tongue * 0.3} 242 ${150 + tongue * 0.5} 242 ${120 + tongue}`, '#d9345a', 6)}
${O(118 + look, 286, 13, 15, c.ink)}${O(332 + look, 268, 13, 15, c.ink)}${L('M150 352l8 -14M176 362l5 -15M204 366l1 -15', c.shade, 6)}`;

// ---------------------------------------------------------------- 3 多腿：腿太多，鞋都不成对
const shoe = [
  (a, b) => `${P('M-11 -52h24v34h10q20 4 20 22h-54z', a)}${P('M-13 -2h58v9h-58z', b)}`, // 靴子
  (a, b) => `${P('M-10 -18h22q4 10 26 10q12 2 12 14h-60z', a)}${P('M-12 1h64v8h-64z', b)}${L('M10 -12l8 -3M18 -8l8 -3', b, 4)}`, // 球鞋
  (a) => P('M-10 -16h22l26 16q8 8 0 8h-20l-14 -8l-4 8h-10z', a), // 高跟
  (a, b) => `${P('M-13 -4h54q8 0 8 10h-62z', a)}${L('M2 -4q12 -20 26 0', b, 7)}`, // 拖鞋
];
export const leg = (x, y, len, kick, k, c = K.legs, w = 17) => {
  const cs = [[c.ink, c.sun], ['#fff', c.ink], [c.sun, c.ink], [c.ink, '#fff'], ['#fff', c.ink], [c.sun, c.ink], [c.ink, c.sun]][k % 7];
  return `${L(`M${x} ${y}Q${x + kick * 1.3} ${y + len * 0.5} ${x + kick} ${y + len - 14}`, c.main, w, 'butt')}${g(x + kick, y + len, 1, shoe[k % 4](...cs))}`;
};
export const legsFace = (x, y, s = 1, c = K.legs) => g(x, y, s, `${O(0, 0, 50, 50, '#fff')}${O(12, 6, 23, 23, c.ink)}${O(20, -3, 7, 7, '#fff')}${O(-88, -12, 16, 16, '#fff')}${O(-84, -10, 8, 8, c.ink)}${L('M-64 66q48 18 100 -6', c.ink, 8)}${P('M-30 73l8 -24l16 25z', '#fff')}`);
/** 多腿：身子要多长有多长。w 是身长，n 是腿数。 */
export const legsGuy = (w = 420, n = 7, c = K.legs) => {
  const step = (w - 130) / (n - 1), kick = [-20, 8, -10, 12, -8, 6, 14, -10, 10];
  return `${Array.from({ length: n }, (_, i) => leg(58 + i * step, 200, [140, 156, 134, 150, 160, 138, 148][i % 7], kick[i % 9], i, c)).join('')}${P(`M8 130C4 40 60 18 140 24C${w * 0.45} 6 ${w * 0.6} 34 ${w - 120} 16C${w - 30} 10 ${w + 4} 60 ${w - 4} 140C${w - 10} 220 ${w - 60} 226 ${w * 0.6} 220C${w * 0.4} 232 110 226 70 222C24 218 10 190 8 130z`, c.main)}${legsFace(w - 100, 98, 1, c)}`;
};
