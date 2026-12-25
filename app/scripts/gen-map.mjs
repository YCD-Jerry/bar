// 酒鬼地图。路、河、绿地来自真实数据（map-data/shanghai.json），经 map-projection.js 投影；地标照着实物画。
// 跑法：npm run art
import { readFileSync } from 'node:fs';
import { C, M, at, burst, el, face, gloss, path, save, solid } from './gen-art.mjs';
import { MAP_H as H, MAP_W as W, project } from '../src/utils/map-projection.js';

const read = (f) => JSON.parse(readFileSync(new URL(`./map-data/${f}`, import.meta.url)));
const data = read('shanghai.json');
const GLYPHS = read('glyphs.json');

const n = (v) => `${+v.toFixed(1)}`;
const xy = ([lng, lat]) => project(lng, lat);
const inside = ([x, y], m = 40) => x > -m && y > -m && x < W + m && y < H + m;
/** 相对坐标比绝对坐标省一半体积。 */
const trace = (pts, close) => {
  let px = 0, py = 0;
  return pts.map(([x, y], i) => { const X = +x.toFixed(1), Y = +y.toFixed(1), s = `${i ? 'l' : 'M'}${n(X - px)} ${n(Y - py)}`; px = X; py = Y; return s; }).join('') + (close ? 'z' : '');
};
const stroke = (d, w, color, more = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;

// ---------------------------------------------------------------- 路
const WIDTH = { small: 5, tertiary: 9, secondary: 13, primary: 17, elevated: 21 };
const roads = data.roads.map(([level, name, pts]) => ({ level, name, pts: pts.map(xy) })).filter((r) => r.pts.some((p) => inside(p)));
const road = (level) => roads.filter((r) => r.level === level).map((r) => trace(r.pts)).join('');

// ---------------------------------------------------------------- 水：黄浦江和苏州河里流的是啤酒
const rings = (list) => list.map((p) => p.map((r) => trace(r.map(xy), true)).join('')).join('');
const size = (r) => Math.abs(r.reduce((s, [x, y], i) => { const [a, b] = r[(i + 1) % r.length]; return s + x * b - a * y; }, 0)) / 2;
/** 沿一圈岸线隔一段取一个点，用来撒酒沫。 */
const shore = (ring, step) => {
  const out = [];
  let left = step;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let t = left;
    for (; t < l; t += step) out.push([a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l]);
    left = t - l;
  });
  return out.filter((p) => inside(p, 10));
};
/** 切角磨圆，岸线才像倒出来的酒。 */
const round = (r) => r.flatMap(([x, y], i) => { const [a, b] = r[(i + 1) % r.length]; return [[x * 0.75 + a * 0.25, y * 0.75 + b * 0.25], [x * 0.25 + a * 0.75, y * 0.25 + b * 0.75]]; });
const water = data.water.map((p) => p.map((r) => round(r.map(xy))));
const river = water.filter((p) => size(p[0]) > 9000);
const ponds = data.water.filter((_, i) => !river.includes(water[i]));
const riverD = river.map((p) => p.map((r) => trace(r, true)).join('')).join('');
const foam = river.flatMap((p) => p.flatMap((r) => shore(r, 21))).map(([x, y], i) => `<circle cx="${n(x)}" cy="${n(y)}" r="${[11, 8, 13, 9, 12][i % 5]}"/>`).join('');

// 街区深浅：按位置取模，同一块地每次都是同一个颜色
const tint = ['', '#5fe2d1', '#2dcbb5', '', '#4fdccb'];
const blocks = [1, 2, 4].map((k) => `<path d="${data.blocks.filter((b) => Math.round((b[0][0] * 7 + b[0][1] * 13) * 1e4) % 5 === k).map((b) => trace(b.map(xy), true)).join('')}" fill="${tint[k]}"/>`).join('');

/** 酒里的气泡，只撒在黄浦江里。 */
const within = ([x, y], ring) => ring.reduce((odd, [ax, ay], i) => { const [bx, by] = ring[(i + 1) % ring.length]; return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !odd : odd; }, false);
const huangpu = river.reduce((a, b) => (size(a[0]) > size(b[0]) ? a : b))[0];
const bubbles = Array.from({ length: 700 }, (_, i) => [(i * 617.3) % W, (i * 389.7) % H]).filter(([x, y]) => [[14, 0], [-14, 0], [0, 14], [0, -14]].every(([a, b]) => within([x + a, y + b], huangpu)))
  .map(([x, y], i) => `<circle cx="${n(x)}" cy="${n(y)}" r="${[3, 6, 4, 8][i % 4]}"/>`).join('');

const base = [
  `<rect width="${W}" height="${H}" fill="#3fd9c4"/>`, blocks,
  `<path d="${rings(data.parks)}" fill="#a5e84a"/>`,
  stroke(road('small'), WIDTH.small, '#c9f7f0'),
  ['tertiary', 'secondary', 'primary'].map((l) => stroke(road(l), WIDTH[l], '#fff')).join(''),
  `<g fill="#fff">${foam}</g>`,
  `<clipPath id="hp"><path d="${riverD}"/></clipPath><path d="${riverD}" fill="#f59a00" stroke="#f59a00" stroke-width="7" stroke-linejoin="round"/><g clip-path="url(#hp)"><path d="${riverD}" fill="#ffb81f" transform="translate(-9 -7)"/></g>`,
  `<path d="${rings(ponds)}" fill="#ffb81f"/><g fill="#ffe08a">${bubbles}</g>`,
  // 高架：白桥面，底下一条蓝灯带
  `<g transform="translate(0 6)">${stroke(road('elevated'), WIDTH.elevated, '#5b7dff')}</g>`,
  stroke(road('elevated'), WIDTH.elevated, '#fff'),
].join('');

// ---------------------------------------------------------------- 字：每个字落在路的走向上
const NEED = new Set();
const word = (t) => [...t].map((c) => { if (!GLYPHS[c]) NEED.add(c); return [c, GLYPHS[c]?.[0] ?? 100]; });
const used = new Set();
const glyph = (c, x, y, s, r) => { used.add(c); return `<use href="#g${c.codePointAt(0).toString(36)}" transform="translate(${n(x)} ${n(y)})${r ? `rotate(${n(r)})` : ''}scale(${+(s / 100).toFixed(3)})translate(${-word(c)[0][1] / 2} 38)"/>`; };
/** 横排地名，(x, y) 是中心。 */
const label = (t, x, y, s = 30) => {
  const w = word(t).map(([c, a]) => [c, (a * s) / 100]);
  let px = x - w.reduce((q, [, a]) => q + a, 0) / 2;
  return w.map(([c, a]) => { px += a; return glyph(c, px - a / 2, y, s); }).join('');
};
/** 沿路走 s，走过头就顺着头尾那一段延长。 */
const walker = (pts) => (s) => {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], l = Math.hypot(x1 - x0, y1 - y0) || 1;
    if (s <= l || i === pts.length - 1) return [x0 + ((x1 - x0) * s) / l, y0 + ((y1 - y0) * s) / l];
    s -= l;
  }
};
/** 离锚点最近的那段同名路，s 是锚点在这段路上走了多远。 */
const nearest = (t, lng, lat) => {
  const [ax, ay] = project(lng, lat);
  let best = null;
  for (const r of roads) {
    if (r.name !== t) continue;
    for (let i = 1, acc = 0; i < r.pts.length; i++) {
      const [x0, y0] = r.pts[i - 1], [x1, y1] = r.pts[i], l = Math.hypot(x1 - x0, y1 - y0) || 1;
      const k = Math.max(0, Math.min(1, ((ax - x0) * (x1 - x0) + (ay - y0) * (y1 - y0)) / l / l));
      const d = Math.hypot(x0 + (x1 - x0) * k - ax, y0 + (y1 - y0) * k - ay);
      if (!best || d < best.d) best = { d, r, s: acc + l * k };
      acc += l;
    }
  }
  if (!best || best.d > 60) { console.error(t, '离锚点太远', Math.round(best?.d ?? -1)); }
  return best;
};
/** 路名：找到离锚点最近的那段同名路，把字一个个排在路上；路太陡时字保持竖直往下念。 */
const roadName = ([t, lng, lat, s = 21, gap = 1.5]) => {
  const best = nearest(t, lng, lat);
  if (!best) return '';
  let pts = best.r.pts;
  let at = walker(pts);
  const chars = [...t], step = s * gap, half = ((chars.length - 1) * step) / 2;
  let [p0, p1] = [at(best.s - half), at(best.s + half)];
  const steep = Math.abs(p1[1] - p0[1]) > Math.abs(p1[0] - p0[0]) * 1.2;
  if (steep ? p1[1] < p0[1] : p1[0] < p0[0]) { pts = [...pts].reverse(); best.s = pts.reduce((q, p, i) => (i ? q + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0) - best.s; at = walker(pts); }
  return chars.map((c, i) => {
    const d = best.s - half + i * step, [x, y] = at(d), [xa, ya] = at(d - step / 2), [xb, yb] = at(d + step / 2);
    const a = (Math.atan2(yb - ya, xb - xa) * 180) / Math.PI;
    word(c);
    return glyph(c, x, y, s, steep ? a - 90 : a);
  }).join('');
};
const halo = (body, w = 6) => `<g fill="${C.ink}" stroke="#fff" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke">${body}</g>`;

// ---------------------------------------------------------------- 地标：照实物的特征画，原点在底边中点
const f = (x, y, o) => face(x, y, { blink: false, ...o });
const rect = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ''} fill="${c}"/>`;
const poly = (d, c) => `<path d="${d}" fill="${c}"/>`;
const row = (k, draw) => Array.from({ length: k }, (_, i) => draw(i)).join('');
const put = (lng, lat, s, body, dx = 0, dy = 0) => { const [x, y] = project(lng, lat); return `<g transform="translate(${n(x + dx)} ${n(y + dy)})scale(${s})">${body}</g>`; };

/**
 * 上海博物馆：114 米见方的石头方座，上面压一只直径 81 米的圆鼎（尺寸来自 OpenStreetMap 建筑轮廓）。
 * 鼎身外撇、刻一圈纹；顶上前后左右四只拱形鼎耳，正面看前后两只是整个拱，左右两只是侧的。
 */
const ear = (y, r, w, a, b) => `${stroke(`M${-r} ${y}V${y - 8}a${r} ${r} 0 0 1 ${2 * r} 0V${y}`, w, b, 'transform="translate(5 0)"').replaceAll('round"', 'butt"').replace('linejoin="butt"', 'linejoin="round"')}${stroke(`M${-r} ${y}V${y - 8}a${r} ${r} 0 0 1 ${2 * r} 0V${y}`, w, a).replace('linecap="round"', 'linecap="butt"')}`;
const side = (x, d) => `${rect(x - 6, -172, 12, 44, d > 0 ? '#d9bb84' : '#fbeccd', 6)}${rect(x - 6 + (d > 0 ? -5 : 11), -169, 6, 40, d > 0 ? '#fbeccd' : '#d9bb84', 3)}`;
const museum = [
  poly('M-150 10L-126 -14H126L150 10z', '#8ed23a'),
  poly('M-120 4V-50H120V4z', '#ecd3a2'), poly('M-120 -50L-96 -78H96L120 -50z', '#fbeccd'), poly('M-120 -50H120V-43H-120z', '#d9bb84'),
  stroke('M-120 -26H120M-120 -11H120', 2.5, '#d3b57e'),
  // 入口：大台阶，两边石柱夹着玻璃
  rect(-34, -56, 68, 44, '#fbeccd'), rect(-25, -48, 50, 36, '#2b3350'), stroke('M-12 -48V-12M0 -48V-12M12 -48V-12M-25 -31H25', 2, '#7f9aff'),
  poly('M-30 -12H30L42 6H-42z', '#fbeccd'), stroke('M-33 -7H33M-37 -1H37', 2.5, '#d9bb84'),
  // 鼎身
  poly('M-78 -76Q0 -54 78 -76L92 -124H-92z', '#ecd3a2'), poly('M34 -62Q60 -67 78 -76L92 -124H48z', '#dcc08c'),
  stroke('M-83 -90Q0 -67 83 -90M-88 -107Q0 -84 88 -107', 3, '#c9a970'),
  row(11, (i) => { const x = -70 + i * 14; return `<circle cx="${x}" cy="${n(-98 + 11.5 * (1 - (x / 86) ** 2))}" r="4" fill="none" stroke="#c9a970" stroke-width="2.500"/>`; }),
  `<ellipse cx="0" cy="-126" rx="95" ry="23" fill="#fbeccd"/><ellipse cx="0" cy="-127" rx="84" ry="18" fill="#dcc08c"/>`,
  ear(-140, 22, 10, '#ecd3a2', '#c9a970'), `<ellipse cx="0" cy="-128" rx="30" ry="6" fill="#a9dfff"/>`,
  side(-84, -1), side(84, 1), ear(-108, 30, 13, '#fff6e2', '#c9a970'),
].join('');

/** 上海大剧院：两头翘起的白色弧顶，底下是玻璃盒子。 */
const theatre = `${rect(-70, -54, 140, 58, '#bfe6ff')}${rect(-70, -54, 140, 12, '#7fc4f5')}${row(6, (i) => rect(-62 + i * 23, -46, 8, 50, '#fff'))}${rect(-34, -84, 68, 30, '#e9eefb')}${poly('M-104 -112Q0 -34 104 -112L98 -84Q0 -44 -98 -84z', '#fff')}${poly('M-98 -84Q0 -44 98 -84L94 -74Q0 -36 -94 -74z', '#c3cce6')}${rect(-84, 2, 168, 8, '#fff', 4)}`;

/** 新天地：青砖墙、红砖带、石箍门框、黑漆大门配铜环，门头有半圆雕花。 */
const shutter = (x, y) => `${rect(x - 21, y, 42, 40, '#f6e6c8', 3)}${rect(x - 15, y + 5, 30, 35, '#ffd76b')}${stroke(`M${x} ${y + 5}V${y + 40}M${x - 15} ${y + 21}H${x + 15}`, 3, '#7b3a24')}${rect(x - 34, y + 3, 12, 37, '#a5452b', 2)}${rect(x + 22, y + 3, 12, 37, '#a5452b', 2)}`;
const shikumen = (x) => `<g transform="translate(${x} 0)">${poly('M-76 6V-132H-52Q-46 -168 0 -176Q46 -168 52 -132H76V6z', '#8794a9')}${poly('M48 6V-140L52 -132H76V6z', '#6d7a90')}${poly('M-82 -128H-56Q-48 -166 0 -175Q48 -166 56 -128H82V-138H64Q54 -178 0 -188Q-54 -178 -64 -138H-82z', '#4b566b')}${[-78, -72, -10].map((y) => rect(-76, y, 152, y === -10 ? 6 : 5, '#d2593a')).join('')}${shutter(0, -138)}${stroke('M-68 -58h16M-60 -44h16M-68 -30h16M50 -58h16M44 -44h16M52 -30h16M-66 -104h14M52 -104h14', 3, '#a6b1c4')}${rect(-42, -58, 84, 64, '#f6e6c8')}${poly('M-46 -58A46 40 0 0 1 46 -58z', '#f6e6c8')}${poly('M-32 -62A32 26 0 0 1 32 -62z', '#d9bb84')}<path d="M0 -84q10 8 0 18q-10 -10 0 -18zM-20 -66q4 -12 14 -8M20 -66q-4 -12 -14 -8" fill="none" stroke="#f6e6c8" stroke-width="4"/>${rect(-50, -62, 100, 8, '#e3cda3', 2)}${rect(-29, -50, 58, 56, C.ink)}${rect(-1.5, -50, 3, 56, '#5a5a66')}<g fill="none" stroke="${C.yellow}" stroke-width="3.500"><circle cx="-10" cy="-20" r="5"/><circle cx="10" cy="-20" r="5"/></g></g>`;
const parasol = (x, c) => `${stroke(`M${x} 8V-40`, 4, '#fff')}${poly(`M${x - 30} -34Q${x} -66 ${x + 30} -34z`, c)}${rect(x - 16, -8, 32, 6, '#a86c40', 3)}`;
const xintiandi = `${shikumen(-78)}${shikumen(78)}${stroke('M-160 -118Q-80 -76 0 -112Q80 -76 160 -118', 3, C.ink)}${row(11, (i) => { const x = -140 + i * 28, u = ((((x + 160) % 160) / 160) - 0.5) * 2; return `<circle cx="${x}" cy="${n(-95 - 18 * u * u + 6)}" r="6" fill="${C.yellow}"/>`; })}${parasol(0, C.red)}${parasol(172, '#fff')}`;

/**
 * 武康大楼：从淮海中路、武康路口看过去的那个角度。船头很窄、转角是圆的，右边是长长的淮海路一侧，左边武康路一侧短。
 * 八层分三段：一二层仿石基座带连续券廊，三到七层清水红砖，顶层又是仿石。三层和八层各有一圈通长阳台。
 */
const wukang = (() => {
  const STONE = '#f3e4c8', STONE2 = '#d9c39a', BRICK = '#c4673f', BRICK2 = '#a14d2c', GLASS = '#6d3521', PALE = '#fff4de';
  // 一面墙：u 从船头 0 到远端 1，v 是楼层 0（地面）到 8.6（女儿墙顶）。远端按透视收窄
  const wall = (x0, x1, near, far) => {
    const at = (u, v) => { const t = Math.sign(u) * Math.abs(u) ** 0.86, lo = near[0] + (far[0] - near[0]) * t, hi = near[1] + (far[1] - near[1]) * t; return `${n(x0 + (x1 - x0) * t)} ${n(lo + (hi - lo) * (v / 8.6))}`; };
    return { at, quad: (u0, u1, v0, v1, c) => poly(`M${at(u0, v0)}L${at(u1, v0)}L${at(u1, v1)}L${at(u0, v1)}z`, c) };
  };
  const right = wall(-34, 132, [12, -186], [-6, -116]), left = wall(-58, -104, [12, -186], [0, -142]);
  const face3 = (w, k, stone, brick, line) => {
    const cell = 1 / k, out = [w.quad(0, 1, 0, 2.3, stone), w.quad(0, 1, 2.3, 7.2, brick), w.quad(0, 1, 7.2, 8.6, stone)];
    for (let i = 0; i < k; i++) {
      const a = (i + 0.24) * cell, b = (i + 0.76) * cell, m = (a + b) / 2;
      out.push(poly(`M${w.at(a, 0)}L${w.at(a, 0.86)}Q${w.at(a, 1.4)} ${w.at(m, 1.42)}Q${w.at(b, 1.4)} ${w.at(b, 0.86)}L${w.at(b, 0)}z`, GLASS)); // 券廊
      out.push(w.quad(a, b, 1.66, 2.1, GLASS));
      for (let v = 0; v < 5; v++) {
        const y = 2.62 + v * 0.93;
        out.push(w.quad(a, b, y, y + 0.52, PALE));
        if (v && i % 3 === 1) out.push(w.quad(a - 0.12 * cell, b + 0.12 * cell, y - 0.12, y + 0.14, line)); // 四到七层的小阳台
      }
      out.push(poly(`M${w.at(a - 0.1 * cell, 3.17)}L${w.at(b + 0.1 * cell, 3.17)}L${w.at(m, 3.44)}z`, stone)); // 三层窗上的三角山花
      out.push(w.quad(a, b, 7.62, 8.02, GLASS));
    }
    for (const v of [2.24, 7.16]) out.push(w.quad(0, 1.02, v, v + 0.3, PALE), w.quad(0, 1.02, v - 0.09, v, line)); // 两圈通长阳台
    out.push(w.quad(0, 1.02, 8.36, 8.62, PALE));
    return out.join('');
  };
  // 圆角船头：中间一列窗，横线脚跟着弯
  const band = (v0, v1, c) => { const y = (v) => 12 - 198 * (v / 8.6); return poly(`M-58 ${n(y(v0))}Q-46 ${n(y(v0) + 7)} -34 ${n(y(v0))}V${n(y(v1))}Q-46 ${n(y(v1) + 7)} -58 ${n(y(v1))}z`, c); };
  const bow = [band(0, 2.3, '#fbeed6'), band(2.3, 7.2, '#d97a50'), band(7.2, 8.6, '#fbeed6'), poly('M-52 14V-10a6 8 0 0 1 12 0V14z', GLASS),
    ...[1.62, 2.72, 3.65, 4.58, 5.51, 6.44, 7.58].map((v, i) => rect(-52, n(16 - 198 * ((v + 0.5) / 8.6)), 12, 11, i && i < 6 ? PALE : GLASS)), band(2.24, 2.54, PALE), band(7.16, 7.46, PALE), band(8.36, 8.62, PALE)].join('');
  return `${face3(left, 4, STONE2, BRICK2, '#b99f72')}${face3(right, 12, STONE, BRICK, STONE2)}${bow}`;
})();

/** 静安寺：金顶大殿，旁边一座金塔。 */
const eave = (w, y, h) => `${poly(`M${-w} ${y}q14 -3 24 -${h}h${2 * w - 48}q10 ${h - 3} 24 ${h}q-4 9 -14 9h-${2 * w - 28}q-10 0 -14 -9z`, '#f5a800')}${poly(`M${-w} ${y - 3}q14 -3 24 -${h}h${2 * w - 48}q10 ${h - 3} 24 ${h}z`, C.yellow)}`;
const jingan = `${rect(-96, -8, 150, 14, '#fff1d6')}${rect(-78, -50, 114, 44, '#b5542c')}${row(5, (i) => rect(-72 + i * 24, -50, 8, 44, '#8a3b1c'))}<g transform="translate(-21 0)">${eave(82, -50, 30)}${rect(-44, -96, 88, 16, '#b5542c')}${eave(62, -94, 32)}</g><g transform="translate(78 0)">${rect(-30, -8, 60, 14, '#fff1d6')}${[0, 1, 2, 3, 4].map((i) => `${rect(-20 + i * 2, -34 - i * 30, 40 - i * 4, 28, '#b5542c')}${eave(34 - i * 3, -32 - i * 30, 9)}`).join('')}${poly('M-5 -166L0 -204L5 -166z', C.yellow)}</g>`;

/** 上海展览中心：俄式柱廊、鎏金尖塔、塔尖一颗红星。 */
const expo = `${rect(-110, -44, 220, 48, '#fff1d6')}${row(12, (i) => rect(-102 + i * 18, -36, 8, 40, '#e3c9a0', 4))}${rect(-116, -52, 232, 10, '#e3c9a0')}${rect(-44, -92, 88, 44, '#fff1d6')}${row(4, (i) => poly(`M${-36 + i * 19} -48V-70a7 8 0 0 1 14 0V-48z`, '#c7a86f'))}${rect(-28, -120, 56, 30, '#fff1d6')}${rect(-32, -124, 64, 7, '#e3c9a0')}${rect(-16, -144, 32, 22, '#fff1d6')}${poly('M-11 -144L0 -236L11 -144z', '#ffb81f')}${poly('M0 -236L11 -144H2z', '#e08e00')}${burst(0, -242, 6, 14, 5, C.red)}`;

/** 徐家汇天主堂：红砖双尖塔。 */
const church = `${poly('M-34 4V-84L0 -118L34 -84V4z', '#cf5a3a')}<circle cx="0" cy="-66" r="15" fill="#fff1d6"/><circle cx="0" cy="-66" r="9" fill="#7f9aff"/>${poly('M-11 4V-22a11 12 0 0 1 22 0V4z', '#5d2f1f')}${[-50, 50].map((x) => `<g transform="translate(${x} 0)">${rect(-19, -118, 38, 122, x < 0 ? '#dd6b48' : '#c25235')}${poly('M-7 -34V-56a7 9 0 0 1 14 0V-34zM-7 -78V-98a7 9 0 0 1 14 0V-78z', '#fff1d6')}${rect(-22, -122, 44, 7, '#fff1d6')}${poly('M-18 -122L0 -200L18 -122z', '#5b6a86')}${poly('M0 -200L18 -122H3z', '#44516b')}${stroke('M0 -200v-18M-6 -211h12', 3.5, C.ink)}</g>`).join('')}`;

/** 东方明珠：三条斜腿、下大上小两颗球，中间三根直筒串着小球。 */
const pearl = `<g stroke-linecap="round" stroke-width="13"><path d="M-14 -96L-66 6M14 -96L66 6" stroke="#b9c3d6"/><path d="M0 -96V6" stroke="#dfe5f2"/></g>${[-16, 0, 16].map((x, i) => rect(x - 5.5, -262, 11, 250, ['#dfe5f2', '#fff', '#b9c3d6'][i])).join('')}${row(3, (i) => `<circle cx="0" cy="${-168 - i * 25}" r="9" fill="${C.pink}"/>`)}${solid(el('circle', 'cx="0" cy="-104" r="50"'), '#ff5f8f', '#d2346c', -10, -8)}${stroke('M-46 -88Q0 -70 46 -88', 5, '#ffc1d5')}${solid(el('circle', 'cx="0" cy="-262" r="34"'), '#ff5f8f', '#d2346c', -8, -6)}${stroke('M-31 -252Q0 -238 31 -252', 4, '#ffc1d5')}${rect(-6, -330, 12, 40, '#dfe5f2')}${solid(el('circle', 'cx="0" cy="-328" r="13"'), '#ff5f8f', '#d2346c', -4, -3)}${poly('M-5 -338L0 -424L5 -338z', '#8f9ab0')}${gloss(-18, -128, -35, 9, 5)}${f(0, -112, { mood: 'laugh', look: [-3, 1], s: 0.72 })}`;
/** 陆家嘴三件套：扭着上去的上海中心、顶上开梯形口的环球、节节收分的金茂。 */
const tower = `${solid(path('M-46 4C-58 -130 -40 -280 -26 -372q8 -30 34 -38q20 -2 21 22C38 -280 54 -130 48 4z'), '#8fb4ff', '#5b7dff', -14, 0)}${stroke('M14 -404C-22 -280 44 -180 20 2', 9, '#dbe6ff')}${stroke('M-34 -60q34 14 72 0M-38 -130q36 14 74 0M-34 -210q32 12 66 0M-28 -290q26 10 54 0', 3, '#c4d6ff')}${f(-10, -250, { mood: 'wow', look: [-3, 2], s: 0.7 })}`;
const opener = `${solid(path('M-42 4L-34 -322L-22 -346H24L34 -322L44 4z'), '#2f5bff', '#1c3fd0', -16, 0)}${poly('M-21 -334H23L15 -296H-13z', '#62e3d1')}${stroke('M-36 -230H36M-38 -160H38M-40 -90H40', 3, '#7f9aff')}${f(-4, -200, { mood: 'smirk', look: [-3, 1], s: 0.74 })}`;
const jinmao = `${row(7, (i) => { const w = 42 - i * 4.4, y = -i * 40; return `${rect(n(-w), n(y - 40 + (i ? 0 : 4)), n(w * 2), 40, '#c9d2e4')}${rect(n(w * 0.45), n(y - 40), n(w * 0.55), 40 + (i ? 0 : 4), '#9ba8c2')}${poly(`M${n(-w - 4)} ${n(y - 38)}L${n(-w + 4)} ${n(y - 46)}H${n(w - 4)}L${n(w + 4)} ${n(y - 38)}z`, '#eef2fb')}`; })}${rect(-8, -300, 16, 22, '#9ba8c2')}${poly('M-4 -298L0 -352L4 -298z', '#7886a3')}${f(-2, -96, { mood: 'zen', s: 0.62 })}`;

/** 海关大楼：新古典底座，方钟楼。 */
const customs = `${solid(path('M-74 6v-104h148v104z'), '#fff1d6', '#e3c9a0', -12, 0)}${row(6, (i) => rect(-64 + i * 21, -62, 9, 68, '#d9bb84', 4))}${rect(-80, -104, 160, 10, '#e3c9a0')}${rect(-46, -128, 92, 26, '#fff1d6')}${solid(path('M-32 -126v-92h64v92z'), '#fff1d6', '#e3c9a0', -10, 0)}<circle cx="0" cy="-176" r="27" fill="${C.ink}"/><circle cx="0" cy="-176" r="22" fill="#fff"/>${stroke('M0 -176V-190M0 -176L10 -170', 4, C.ink)}${rect(-37, -224, 74, 8, '#e3c9a0')}${poly('M-26 -224V-238H26V-224zM-15 -238V-250H15V-238z', '#fff1d6')}${stroke('M0 -250V-290', 4, C.ink)}${poly('M2 -290h26v16h-26z', C.red)}`;
/** 外白渡桥：两跨钢桁架。 */
const truss = (x) => `${stroke(`M${x - 50} 0Q${x} -62 ${x + 50} 0M${x - 50} 0H${x + 50}`, 7, '#5f6f8f')}${stroke(`M${x - 34} 0V-20L${x - 12} 0V-31L${x + 12} 0V-31L${x + 34} 0V-20`, 4, '#5f6f8f')}`;
const waibaidu = `<g transform="rotate(-62)">${rect(-108, -4, 216, 14, '#fff', 5)}${truss(-50)}${truss(50)}</g>`;
/** 豫园：九曲桥通到湖心亭。 */
const yuyuan = `<ellipse cx="0" cy="0" rx="112" ry="26" fill="#ffb81f"/>${stroke('M-108 12L-78 -2L-56 14L-34 0L-14 12M108 14L82 0L58 14L36 2L16 12', 9, '#f3e2c0')}${row(4, (i) => rect(-46 + i * 28, -44, 8, 46, '#b5342a'))}${rect(-46, -36, 92, 26, '#f3e2c0')}${row(5, (i) => rect(-40 + i * 17, -34, 11, 22, '#7b3a24', 2))}${poly('M-86 -56q14 12 28 6q16 -6 26 -26h64q10 20 26 26q14 6 28 -6q-2 26 -26 24h-120q-24 2 -26 -24z', '#39424f')}${rect(-28, -96, 56, 22, '#b5342a')}${poly('M-60 -104q12 8 22 2q22 -10 38 -40q16 30 38 40q10 6 22 -2q-2 20 -20 18h-80q-18 2 -20 -18z', '#39424f')}<circle cx="0" cy="-146" r="6" fill="${C.yellow}"/>`;
/** 当代艺术博物馆：老电厂，烟囱上挂着巨型温度计。 */
const psa = `${rect(-84, -52, 124, 56, '#dfe5f2')}${rect(-84, -52, 124, 10, '#b9c3d6')}${row(5, (i) => rect(-76 + i * 23, -34, 14, 26, '#7f9aff', 2))}${poly('M46 4L52 -176H80L86 4z', '#eef2fb')}${poly('M70 4L69 -176H80L86 4z', '#c3cce6')}${rect(50, -180, 32, 9, C.red)}${rect(61, -150, 9, 118, '#fff', 4)}${rect(63, -104, 5, 76, C.red, 2)}<circle cx="65.500" cy="-28" r="9" fill="${C.red}"/>`;
/** 梅奔文化中心：一只飞碟。 */
const saucer = `<ellipse cx="0" cy="-4" rx="86" ry="14" fill="#8f9ab0"/>${poly('M-60 -10L-44 -26H44L60 -10z', '#c9d2e4')}<ellipse cx="0" cy="-34" rx="112" ry="26" fill="#9ba8c2"/><ellipse cx="0" cy="-42" rx="112" ry="25" fill="#eef2fb"/><ellipse cx="0" cy="-52" rx="66" ry="17" fill="#c9d2e4"/>${row(9, (i) => `<circle cx="${-88 + i * 22}" cy="${n(-26 + 7 * (1 - ((i - 4) / 4) ** 2))}" r="4.500" fill="${[C.yellow, C.pink, C.blue][i % 3]}"/>`)}`;

/**
 * 两座过江大桥不按图标摆，直接架在真实的桥位上。
 * a、b 是桥两头的经纬度；拱和塔从桥面往上长。卢浦大桥接近南北走向，正着往上长会和桥面叠成一条线，所以 lean 让拱往东歪一点。
 */
const bridge = (a, b, lean = 0) => {
  const [x0, y0] = project(...a), [x1, y1] = project(...b), l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
  return (t, side = 0, up = 0) => [x0 + (x1 - x0) * t + nx * side + up * lean, y0 + (y1 - y0) * t + ny * side - up * Math.sqrt(1 - lean * lean)];
};
/** 卢浦大桥：一跨过江的银灰钢拱，两片拱肋往里靠，中间有横撑，桥面从拱里穿过去。 */
const LUPU = [[121.47524, 31.1939], [121.47723, 31.1889]];
const lupu = (() => {
  const B = bridge(LUPU[0], LUPU[1], 0.9), rise = 92, dip = 16;
  const rib = (side) => Array.from({ length: 41 }, (_, i) => { const t = i / 40, h = 4 * t * (1 - t); return B(t, side * (1 - 0.45 * h), rise * h - dip); });
  const deck = trace([B(-0.22), B(1.22)]), A = rib(-19), Z = rib(19), mid = (t, s) => B(t, s);
  const hang = (ribPts, s) => Array.from({ length: 13 }, (_, i) => { const k = 8 + i * 2; const [x, y] = ribPts[k], [u, v] = mid(k / 40, s); return `M${n(x)} ${n(y)}L${n(u)} ${n(v)}`; }).join('');
  const brace = Array.from({ length: 11 }, (_, i) => { const k = 10 + i * 2; return `M${n(A[k][0])} ${n(A[k][1])}L${n(Z[k][0])} ${n(Z[k][1])}`; }).join('');
  return [
    `<g transform="translate(0 9)">${stroke(deck, 27, '#e08e00')}</g>`,
    stroke(trace(Z), 13, '#7d8aa5'), stroke(hang(Z, 11), 2.5, '#fff'),
    stroke(deck, 25, '#c9d2e4'), stroke(deck, 20, '#fff'), stroke(deck, 2.5, '#9ba8c2', 'stroke-dasharray="9 9"'),
    stroke(brace, 6, '#9ba8c2'), stroke(hang(A, -11), 2.5, '#eef2fb'),
    `<g transform="translate(3 4)">${stroke(trace(A), 14, '#7d8aa5')}</g>`, stroke(trace(A), 12, '#dfe5f2'),
  ].join('');
})();
/**
 * 南浦大桥：两座 H 形主塔，扇形斜拉索。423 米一跨过江，江里没有桥墩，两座塔各站一岸。
 * 桥线和河岸的交点在 0.028 和 0.367（全长 1011 米），主跨对着江面居中。
 * 塔画得比真的粗，所以两边各再往岸里退一点，塔脚才不会沾到水。
 */
const NANPU_TOWERS = [-0.045, 0.445];
const NANPU = [[121.4990, 31.2082], [121.50878, 31.20462]];
const nanpu = (() => {
  const B = bridge(NANPU[0], NANPU[1]);
  const deck = trace([B(-0.23), B(0.8)]);
  const [W1, E1] = NANPU_TOWERS;
  const pylon = (t) => { const [a, b] = [B(t, -15), B(t, 15)], top = 84; return `${stroke(`M${n(a[0])} ${n(a[1] + 12)}L${n(a[0] + 4)} ${n(a[1] - top)}M${n(b[0])} ${n(b[1] + 12)}L${n(b[0] - 4)} ${n(b[1] - top)}`, 9, '#eef2fb')}${stroke(`M${n(a[0] + 3)} ${n(a[1] - top * 0.55)}L${n(b[0] - 3)} ${n(b[1] - top * 0.55)}M${n(a[0] + 4)} ${n(a[1] - top * 0.85)}L${n(b[0] - 4)} ${n(b[1] - top * 0.85)}`, 6, '#c3cce6')}`; };
  const stays = (t, side) => Array.from({ length: 10 }, (_, i) => { const d = (i < 5 ? i - 5 : i - 4) * 0.04, [x, y] = B(t, side, 77), [u, v] = B(t + d, side * 0.7); return `M${n(x)} ${n(y)}L${n(u)} ${n(v)}`; }).join('');
  return [`<g transform="translate(0 8)">${stroke(deck, 24, '#e08e00')}</g>`, stroke(stays(W1, 13) + stays(E1, 13), 2, '#fff'), stroke(deck, 22, '#fff'), pylon(W1), pylon(E1), stroke(stays(W1, -13) + stays(E1, -13), 2, '#eef2fb')].join('');
})();

// ---------------------------------------------------------------- 摆上去：[经度, 纬度, 缩放, 画, 挪一点 dx, dy, 占地宽, 高]
const SPOTS = [
  [121.4412, 31.22546, 0.72, jingan, 4, 8, 170, 160], [121.44844, 31.22618, 0.62, expo, 0, 16, 150, 160], [121.4337, 31.20626, 0.8, wukang, -20, 8, 240, 160],
  [121.43148, 31.19297, 0.66, church, 0, 16, 100, 150], [121.46733, 31.23146, 0.56, theatre, 0, 22, 120, 66], [121.47096, 31.23022, 0.78, museum, 6, 34, 236, 150],
  [121.47069, 31.2224, 0.62, xintiandi, 40, 74, 240, 130], [121.4878, 31.2291, 0.66, yuyuan, 0, 40, 150, 120], [121.4855, 31.2384, 0.52, customs, -6, 88, 110, 190],
  [121.4858, 31.2454, 0.5, waibaidu, 0, 0, 60, 60], [121.49526, 31.24189, 0.56, pearl, 0, 22, 90, 250], [121.50141, 31.23725, 0.62, jinmao, -52, 26, 70, 230],
  [121.50304, 31.23658, 0.62, opener, 30, 16, 70, 230], [121.50127, 31.23555, 0.62, tower, -4, 46, 70, 270], [121.4939, 31.20306, 0.62, psa, 0, 20, 120, 120],
  [121.48868, 31.191, 0.66, saucer, 0, 24, 150, 60],
];
/** 每家店的插画在页面上单独放；这里只给它们留出空地，并在真实位置点一个墨点。 */
const { MAP_BARS } = await import('../src/utils/drunk-map.ts');

const PLACES = [['静安寺', 121.4412, 31.22546, -40, 34], ['展览中心', 121.44844, 31.22618, 12, 34, 22], ['武康大楼', 121.4337, 31.20626, -20, 42], ['徐家汇', 121.4335, 31.1942, 30, 62], ['大剧院', 121.46733, 31.23146, 0, 46, 22],
  ['上海博物馆', 121.47096, 31.23022, 6, 62], ['新天地', 121.47069, 31.2224, 40, 102], ['豫园', 121.4878, 31.2291, 0, 78], ['外滩', 121.4855, 31.2384, -70, 74], ['外白渡桥', 121.4858, 31.2454, -76, -8, 22],
  ['陆家嘴', 121.50127, 31.23555, 10, 82, 34], ['东方明珠', 121.49526, 31.24189, 0, 48, 24], ['卢浦大桥', 121.4752, 31.1925, -92, 0], ['南浦大桥', 121.5042, 31.2064, 26, 58], ['梅奔中心', 121.48868, 31.191, 0, 52, 24], ['当代艺术博物馆', 121.4939, 31.20306, 0, 44, 20], ['田子坊', 121.4646, 31.2087, 0, 0, 26]];
const ROADS = [
  ['延安高架路', 121.4290, 31.2150, 22], ['延安高架路', 121.4790, 31.2316, 20], ['南北高架路', 121.4617, 31.2400, 22], ['南北高架路', 121.4705, 31.2050, 22], ['内环高架路', 121.4600, 31.1955, 22], ['内环高架路', 121.4840, 31.2010, 22],
  ['南京西路', 121.4570, 31.2310], ['南京路步行街', 121.4757, 31.2381, 18, 1.2], ['北京西路', 121.4560, 31.2335], ['淮海中路', 121.4570, 31.2195], ['淮海中路', 121.4400, 31.2105], ['巨鹿路', 121.4575, 31.2247, 18], ['长乐路', 121.4590, 31.2220, 18], ['富民路', 121.4464, 31.2212, 17, 1.2],
  ['复兴中路', 121.4560, 31.2140], ['复兴中路', 121.4760, 31.2190, 19], ['衡山路', 121.4425, 31.2045], ['华山路', 121.4310, 31.2130], ['常熟路', 121.4460, 31.2150, 18], ['陕西南路', 121.4560, 31.2100], ['瑞金二路', 121.4620, 31.2130, 18], ['西藏中路', 121.4700, 31.2370], ['西藏南路', 121.4830, 31.2130],
  ['河南南路', 121.4870, 31.2200], ['福州路', 121.4790, 31.2350, 18], ['人民路', 121.4860, 31.2318, 18], ['中华路', 121.4925, 31.2200, 18], ['徐家汇路', 121.4705, 31.2110], ['肇嘉浜路', 121.4500, 31.2010], ['思南路', 121.4660, 31.2120, 18], ['马当路', 121.4725, 31.2160, 18], ['黄陂南路', 121.4738, 31.2145, 18],
  ['建国西路', 121.4530, 31.2070, 19], ['永嘉路', 121.4530, 31.2105, 18], ['安福路', 121.4390, 31.2140, 18], ['万航渡路', 121.4320, 31.2265, 19], ['江苏路', 121.4250, 31.2190], ['愚园路', 121.4285, 31.2218, 19], ['新闸路', 121.4520, 31.2350, 19], ['世纪大道', 121.5110, 31.2353], ['浦东南路', 121.5110, 31.2270], ['陆家浜路', 121.4860, 31.2143], ['中山南路', 121.4990, 31.2190], ['斜土路', 121.4600, 31.2010, 19],
];

// 占地表：路、水、地标、店、字都占位，剩下的空地才种树盖房子
const CELL = 8, GW = Math.ceil(W / CELL), GH = Math.ceil(H / CELL), busy = new Uint8Array(GW * GH);
const mark = (x0, y0, x1, y1) => { for (let j = Math.max(0, Math.floor(y0 / CELL)); j <= Math.min(GH - 1, y1 / CELL); j++) for (let i = Math.max(0, Math.floor(x0 / CELL)); i <= Math.min(GW - 1, x1 / CELL); i++) busy[j * GW + i] = 1; };
const free = (x0, y0, x1, y1) => { for (let j = Math.floor(y0 / CELL); j <= y1 / CELL; j++) for (let i = Math.floor(x0 / CELL); i <= x1 / CELL; i++) if (i < 0 || j < 0 || i >= GW || j >= GH || busy[j * GW + i]) return false; return true; };
for (const r of roads) for (let i = 1; i < r.pts.length; i++) {
  const [a, b] = [r.pts[i - 1], r.pts[i]], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)), w = WIDTH[r.level] / 2 + (r.level === 'small' ? -2.5 : 1);
  for (let k = 0; k <= m; k++) { const x = a[0] + ((b[0] - a[0]) * k) / m, y = a[1] + ((b[1] - a[1]) * k) / m; mark(x - w, y - w, x + w, y + w); }
}
for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (river.some((p) => within([(i + 0.5) * CELL, (j + 0.5) * CELL], p[0]))) mark((i - 1.5) * CELL, (j - 1.5) * CELL, (i + 1.5) * CELL, (j + 1.5) * CELL);
for (const [lng, lat, , , dx, dy, w, h] of SPOTS) { const [x, y] = project(lng, lat); mark(x + dx - w / 2, y + dy - h, x + dx + w / 2, y + dy + 6); }
for (const [t, lng, lat, dx, dy, s = 28] of PLACES) { const [x, y] = project(lng, lat); mark(x + dx - (t.length * s) / 2 - 6, y + dy - s / 2 - 6, x + dx + (t.length * s) / 2 + 6, y + dy + s / 2 + 6); }
for (const b of MAP_BARS) mark(b.x - b.w / 2 - 6, b.y - b.w * 1.1, b.x + b.w / 2 + 6, b.y + 44);

const tree = (x, y, s, c) => { const [a, b] = [['#8fd12e', '#64a814'], ['#18b56b', '#0d8a4e'], ['#c6f432', '#93c41a']][c % 3]; return `<g transform="translate(${n(x)} ${n(y)})scale(${s})"><use href="#t${c % 3}"/></g>`; };
const TREES = [['#8fd12e', '#64a814'], ['#18b56b', '#0d8a4e'], ['#d9ff5c', '#93c41a']].map(([a, b], i) => `<g id="t${i}">${rect(-6, -14, 12, 24, '#a86c40', 6)}${solid(path('M0 -84c22 0 28 16 28 24c14 6 16 40 -6 44q-22 8 -44 0c-22 -4 -20 -38 -6 -44c0 -8 6 -24 28 -24z'), a, b, -8, -6)}</g>`).join('');
/** 三种房子：石库门排屋、花园洋房、公寓楼。 */
const HOUSES = [
  ...['#ff8a5c', '#ff5fa2'].map((c, i) => `<g id="h${i}">${rect(-24, -34, 48, 36, '#fff', 4)}${rect(8, -34, 16, 36, '#d3f1ec', 4)}${poly('M-32 -30L-4 -58a6 6 0 0 1 8 0L32 -30z', c)}${rect(-10, -20, 14, 22, C.ink, 7)}</g>`),
  `<g id="h2">${rect(-30, -30, 60, 32, '#ffd400', 3)}${poly('M-34 -28L-15 -46L4 -28zM-4 -28L15 -46L34 -28z', '#d2593a')}${row(3, (i) => rect(-24 + i * 19, -18, 10, 20, C.ink, 2))}</g>`,
  `<g id="h3">${rect(-18, -70, 36, 72, '#7f9aff', 5)}${rect(6, -70, 12, 72, '#5b7dff', 5)}${row(4, (i) => rect(-12, -60 + i * 15, 14, 8, '#fff', 2))}</g>`,
].join('');
const greens = data.parks.map((p) => p[0].map(xy)).filter((r) => size(r) > 700);
const scatter = [];
for (let i = 0; i < 9000; i++) {
  const x = (i * 1481.13) % W, y = 60 + ((i * 911.77) % (H - 70)), park = greens.some((g) => within([x, y], g));
  if (i < 6000 && !park) continue; // 先把公园种满
  const s = park ? 0.42 + (i % 3) * 0.06 : 0.44, w = park ? 13 : 15, h = park ? 30 : 34;
  if (!free(x - w, y - h, x + w, y + 3)) continue;
  mark(x - w - (park ? 0 : 16), y - h - (park ? 0 : 12), x + w + (park ? 0 : 16), y + 3 + (park ? 0 : 12));
  scatter.push([y, park || i % 5 < 2 ? tree(x, y, s, i) : `<g transform="translate(${n(x)} ${n(y)})scale(${s})"><use href="#h${(i * 7) % 4}"/></g>`]);
}
const standing = [...scatter, ...SPOTS.map(([lng, lat, s, body, dx, dy]) => [project(lng, lat)[1] + dy, put(lng, lat, s, body, dx, dy)])].sort((a, b) => a[0] - b[0]).map((x) => x[1]).join('');

const ferry = `<path d="M-70 -16h140q-8 38 -34 38h-72q-26 0 -34 -38z" fill="${C.red}"/>${rect(-48, -46, 92, 32, '#fff', 8)}${rect(-26, -72, 50, 28, C.blue, 8)}<g fill="${C.ink}"><circle cx="-28" cy="-30" r="6"/><circle cx="-4" cy="-30" r="6"/><circle cx="20" cy="-30" r="6"/></g>${stroke('M-96 28q14 -10 28 0t28 0t28 0t28 0t28 0', 7, '#fff')}`;
const swim = (body) => `${at(-60, -96, 0.6, body)}<ellipse cx="0" cy="0" rx="70" ry="24" fill="#fff"/><g fill="${C.red}"><path d="M-70 0a70 24 0 0 0 22 17l12 -14a44 12 0 0 1 -12 -6zM70 0a70 24 0 0 1 -22 17l-12 -14a44 12 0 0 0 12 -6z"/></g><ellipse cx="0" cy="-5" rx="42" ry="10" fill="#ffb81f"/>`;
const afloat = [
  put(121.4958, 31.2305, 0.55, ferry), put(121.5025, 31.2205, 0.62, swim(M.orange({ mood: 'zen', blink: false }))), put(121.5000, 31.2490, 0.6, swim(M.ice({ mood: 'smile', blink: false }))),
  put(121.4835, 31.1938, 0.55, swim(M.lemon({ mood: 'tongue', blink: false }))), put(121.4650, 31.1870, 0.5, ferry),
].join('');
const spot = ([t, lng, lat, dx, dy, s = 28]) => { const [x, y] = project(lng, lat); return [t, x + dx, y + dy, s]; };
const zhWords = () => [
  halo(ROADS.map(roadName).join(''), 24),
  halo(PLACES.map((p) => label(...spot(p))).join(''), 26),
  `<g fill="#a85b00">${[['黄', 121.4893, 31.2400], ['浦', 121.4899, 31.2375], ['江', 121.4912, 31.2350], ['黄', 121.5038, 31.2184], ['浦', 121.5047, 31.2154], ['江', 121.5047, 31.2124]].map(([c, lng, lat]) => { const [x, y] = project(lng, lat); word(c); return glyph(c, x, y, 34, 0); }).join('')}</g>`,
  halo(label('苏州河', ...project(121.4660, 31.2437), 22), 24),
].join('');

// 英文版只换字。路名照上海路牌的写法：东南西北中写成 (E) (S) (W) (N) (M)，拿着手机能和路牌对上。
const EN_ROADS = {
  延安高架路: "Yan'an Elevated Rd", 南北高架路: 'North-South Elevated Rd', 内环高架路: 'Inner Ring Elevated Rd', 南京西路: 'Nanjing Rd (W)', 南京路步行街: 'Nanjing Rd Pedestrian St', 北京西路: 'Beijing Rd (W)', 淮海中路: 'Huaihai Rd (M)',
  巨鹿路: 'Julu Rd', 长乐路: 'Changle Rd', 富民路: 'Fumin Rd', 复兴中路: 'Fuxing Rd (M)', 衡山路: 'Hengshan Rd', 华山路: 'Huashan Rd', 常熟路: 'Changshu Rd', 陕西南路: 'Shaanxi Rd (S)', 瑞金二路: 'Ruijin Rd (No.2)',
  西藏中路: 'Xizang Rd (M)', 西藏南路: 'Xizang Rd (S)', 河南南路: 'Henan Rd (S)', 福州路: 'Fuzhou Rd', 人民路: 'Renmin Rd', 中华路: 'Zhonghua Rd', 徐家汇路: 'Xujiahui Rd', 肇嘉浜路: 'Zhaojiabang Rd', 思南路: 'Sinan Rd', 马当路: 'Madang Rd',
  黄陂南路: 'Huangpi Rd (S)', 建国西路: 'Jianguo Rd (W)', 永嘉路: 'Yongjia Rd', 安福路: 'Anfu Rd', 万航渡路: 'Wanhangdu Rd', 江苏路: 'Jiangsu Rd', 愚园路: 'Yuyuan Rd', 新闸路: 'Xinzha Rd', 世纪大道: 'Century Ave', 浦东南路: 'Pudong Rd (S)',
  陆家浜路: 'Lujiabang Rd', 中山南路: 'Zhongshan Rd (S)', 斜土路: 'Xietu Rd',
};
const EN_PLACES = {
  静安寺: "Jing'an Temple", 展览中心: 'Exhibition Center', 武康大楼: 'Wukang Mansion', 徐家汇: 'Xujiahui', 大剧院: 'Grand Theatre', 上海博物馆: 'Shanghai Museum', 新天地: 'Xintiandi', 豫园: 'Yu Garden', 外滩: 'The Bund', 外白渡桥: 'Waibaidu Bridge',
  陆家嘴: 'Lujiazui', 东方明珠: 'Oriental Pearl', 卢浦大桥: 'Lupu Bridge', 南浦大桥: 'Nanpu Bridge', 梅奔中心: 'Mercedes-Benz Arena', 当代艺术博物馆: 'Power Station of Art', 田子坊: 'Tianzifang',
};
/** 英文比中文长，个别地名要挪开：[dx, dy] 加在中文的位置上。 */
const EN_NUDGE = { 静安寺: [-34, 0], 大剧院: [-22, 2], 外白渡桥: [-22, -16] };
/** 键是 ROADS 里的序号，值是换一个锚点。 */
const EN_ROAD_AT = { 12: [121.4467, 31.2199], 14: [121.4778, 31.2196] };
/** 一行英文顺着折线走，按字母宽度排，角度取前后一段的平均，转弯处不会散架。 */
const along = (t, pts, mid, s) => {
  if (pts[0][0] > pts[pts.length - 1][0]) { pts = [...pts].reverse(); mid = pts.reduce((q, p, i) => (i ? q + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0) - mid; }
  const go = walker(pts), w = word(t).map(([c, a]) => [c, (a * s) / 100]), total = w.reduce((q, [, a]) => q + a, 0);
  let d = mid - total / 2;
  return w.map(([c, a]) => {
    const [x, y] = go(d + a / 2), [xa, ya] = go(d + a / 2 - s * 1.4), [xb, yb] = go(d + a / 2 + s * 1.4);
    d += a;
    return c === ' ' ? '' : glyph(c, x, y, s, (Math.atan2(yb - ya, xb - xa) * 180) / Math.PI);
  }).join('');
};
const enWords = () => [
  halo(ROADS.map(([t, lng, lat, s = 21], i) => { const [a, b] = EN_ROAD_AT[i] ?? [lng, lat], hit = nearest(t, a, b); return hit ? along(EN_ROADS[t], hit.r.pts, hit.s, s + 1) : ''; }).join(''), 24),
  halo(PLACES.map((p) => { const [t, x, y, s] = spot(p), [dx, dy] = EN_NUDGE[t] ?? [0, 0]; return label(EN_PLACES[t], x + dx, y + dy, s); }).join(''), 26),
  `<g fill="#a85b00">${[[[121.4888, 31.2415], [121.4896, 31.2385], [121.4910, 31.2355], [121.4930, 31.2325]], [[121.5038, 31.2200], [121.5050, 31.2165], [121.5053, 31.2130], [121.5048, 31.2095]]].map((r) => { const pts = r.map(xy), l = pts.reduce((q, p, i) => (i ? q + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0); return along('Huangpu River', pts, l / 2, 34); }).join('')}</g>`,
  halo(label('Suzhou Creek', ...project(121.4660, 31.2437), 22), 24),
].join('');
// ---------------------------------------------------------------- 店：每家一张 200×220，页面上会晃、能点。只画名字让人想到的东西，不用店家的标志
const big = (c, x, y, s, fill) => { word(c); return `<path d="${GLYPHS[c]?.[1] ?? ''}" fill="${fill}" transform="translate(${x} ${y})scale(${s / 100})"/>`; };
const ground = (c = '#1fa896', w = 78) => `<ellipse cx="100" cy="206" rx="${w}" ry="11" fill="${c}"/>`;
const door = (x, w = 28, h = 44, y = 204) => poly(`M${x} ${y}V${y - h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y}z`, C.ink);

/**
 * INS新乐园：复兴公园里的红房子。楼身又长又方（轮廓约 90×45 米），六层，左中右三段对称；
 * 陶土红竖格栅，香槟金收边，墙面里嵌着发光的玻璃盒子，底层一圈雨棚，楼前是音乐喷泉。
 */
const insArt = (() => {
  const R = '#c5302b', D = '#a02320', L = '#df574b', G = '#f3cf86', G2 = '#d8a94f';
  const louvre = (x, w, y, h) => row(Math.floor(w / 6), (i) => rect(x + 1.5 + i * 6, y, 2.6, h, i % 3 === 1 ? L : D));
  const box = (x, y, w, h, cols, rows, pal) => `${rect(x - 3, y - 3, w + 6, h + 6, G, 1.5)}${row(cols * rows, (i) => { const cw = w / cols, ch = h / rows; return rect(n(x + (i % cols) * cw + 0.8), n(y + Math.floor(i / cols) * ch + 0.8), n(cw - 1.6), n(ch - 1.6), pal[((i % cols) * 3 + Math.floor(i / cols) * 2) % pal.length], 1); })}`;
  const warm = ['#fff3c4', '#ffd76b', '#ffe9a0'], cool = ['#8fe9ff', '#ff9ccb', '#fff3c4', '#b9a5ff', '#ffd76b'];
  const wing = (x, flip) => { const at = (dx, w) => (flip ? x + 58 - dx - w : x + dx); return `${rect(x, 92, 58, 86, R)}${louvre(x, 58, 92, 86)}${[106, 122, 138, 154].map((y) => rect(x, y, 58, 2, G2)).join('')}${rect(x - 2, 86, 62, 7, G)}${box(at(6, 26), 112, 26, 24, 2, 2, warm)}${box(at(38, 14), 98, 14, 20, 1, 2, cool)}${box(at(38, 14), 142, 14, 14, 1, 1, ['#8fe9ff'])}`; };
  const sign = [['I', 67], ['N', 80], ['S', 108]];
  return [
    ground('#6fbf2a', 98),
    wing(8, false), wing(134, true), rect(64, 78, 72, 100, R), louvre(64, 72, 80, 30), rect(60, 71, 80, 8, G, 1), rect(64, 79, 72, 2, G2),
    box(72, 88, 56, 72, 5, 5, cool),
    rect(8, 170, 184, 30, '#3a1416'), row(17, (i) => rect(n(11 + i * 10.6), 175, 8.4, 25, i > 5 && i < 11 ? '#fff3c4' : i % 2 ? '#ffd76b' : '#ffc24a', 1)), rect(2, 163, 196, 8, G, 2), rect(2, 169, 196, 3, G2), rect(0, 199, 200, 6, '#fff1d6', 2),
    stroke('M76 72V62M100 72V62M124 72V62', 4, C.ink),
    `<g stroke="#fff" stroke-width="24" stroke-linejoin="round">${sign.map(([c, x]) => big(c, x, 62, 44, '#fff')).join('')}</g>${sign.map(([c, x]) => big(c, x, 62, 44, C.red)).join('')}`,
    `<g transform="translate(18 210)scale(.5)"><use href="#t1"/></g><g transform="translate(184 210)scale(.46)"><use href="#t0"/></g>`,
    `<ellipse cx="100" cy="211" rx="34" ry="7" fill="#8fd8ff"/>${stroke('M100 210V184M100 187q-13 -4 -18 19M100 187q13 -4 18 19', 3.5, '#fff')}`,
  ].join('');
})();

const BAR_ART = {
  ins: insArt,
  // RONG：一张大沙发坐在屋顶上
  rong: `${ground()}${solid(el('rect', 'x="30" y="120" width="140" height="84" rx="10"'), '#fff1d6', '#ecc98f', -10, 0)}${rect(22, 112, 156, 14, C.ink, 7)}${door(86)}${rect(44, 142, 28, 34, C.yellow, 5)}${rect(128, 142, 28, 34, C.yellow, 5)}${solid(path('M42 66a24 24 0 0 1 24 -34h68a24 24 0 0 1 24 34v34h-116z'), C.red, '#c9280c', -6, -6)}${solid(path('M22 66a15 15 0 0 1 30 0v16h96v-16a15 15 0 0 1 30 0v34a12 12 0 0 1 -12 12h-132a12 12 0 0 1 -12 -12z'), '#ff6a4d', '#d93816', -4, -5)}${f(100, 54, { s: 0.72, mood: 'grin', look: [-2, 1] })}`,
  // MAX：旋钮拧到头的音箱
  max: `${ground()}${solid(el('rect', 'x="36" y="22" width="128" height="182" rx="20"'), C.blue, '#1c3fd0', -12, 0)}<circle cx="94" cy="146" r="44" fill="${C.ink}"/><circle cx="94" cy="146" r="33" fill="#7f9aff"/>${f(94, 138, { s: 0.74, mood: 'laugh', look: [2, 1] })}<circle cx="94" cy="66" r="30" fill="#fff"/><circle cx="94" cy="66" r="19" fill="${C.ink}"/>${stroke('M94 66L108 54', 6, C.yellow)}${row(7, (i) => { const a = (-210 + i * 40) * Math.PI / 180; return `<circle cx="${n(94 + 38 * Math.cos(a))}" cy="${n(66 + 38 * Math.sin(a))}" r="4" fill="${i > 4 ? C.red : C.yellow}"/>`; })}${stroke('M174 92q14 20 0 42M186 78q24 34 0 70', 7, '#fff')}`,
  // MASS：一只砝码
  mass: `${ground()}<path d="M100 74V46" stroke="#5a30d8" stroke-width="22"/><circle cx="100" cy="34" r="19" fill="none" stroke="${C.purple}" stroke-width="13"/>${solid(path('M62 78a14 14 0 0 1 14 -12h48a14 14 0 0 1 14 12l26 108a16 16 0 0 1 -16 20h-96a16 16 0 0 1 -16 -20z'), C.purple, '#5a30d8', -14, 0)}${f(96, 118, { s: 0.86, mood: 'smirk', look: [3, 1] })}${rect(62, 166, 70, 26, '#b39bff', 13)}${big('K', 74, 189, 24, C.ink)}${big('G', 98, 189, 24, C.ink)}`,
  // ORII：带光环的舞球
  orii: `${ground()}${stroke('M100 24V4', 6, C.ink)}<path d="M12 116A92 26 -14 0 1 188 90" fill="none" stroke="${C.yellow}" stroke-width="13" stroke-linecap="round"/>${solid(el('circle', 'cx="100" cy="102" r="70"'), '#ffb3d3', C.pink, -12, -10)}${stroke('M42 66Q100 86 158 66M32 102Q100 126 168 102M42 142Q100 162 158 142M70 42Q56 102 70 164M130 42Q144 102 130 164', 3.5, '#fff')}${f(100, 96, { s: 0.96, mood: 'wow', look: [2, -2] })}<path d="M12 116A92 26 -14 0 0 188 90" fill="none" stroke="${C.yellow}" stroke-width="13" stroke-linecap="round"/>${burst(166, 38, 6, 17, 4, '#fff')}`,
  // KEV：外滩18号的石头老楼，戴着耳机
  kev: `${ground()}${solid(el('rect', 'x="30" y="60" width="140" height="144" rx="5"'), '#fff1d6', '#e3c9a0', -12, 0)}${rect(22, 54, 156, 12, '#e3c9a0', 3)}${rect(24, 116, 152, 7, '#e3c9a0')}${row(5, (i) => rect(40 + i * 25, 126, 12, 48, '#d9bb84', 5))}${rect(24, 172, 152, 6, '#e3c9a0')}${door(86, 28, 28)}${rect(44, 184, 20, 20, C.blue, 3)}${rect(136, 184, 20, 20, C.blue, 3)}${f(98, 82, { s: 0.78, mood: 'smile', look: [3, 0] })}${stroke('M30 82V56a70 48 0 0 1 140 0V82', 12, C.ink)}${rect(14, 72, 28, 42, C.red, 13)}${rect(158, 72, 28, 42, C.red, 13)}`,
  // The Dome：楼顶扣着玻璃穹顶
  dome: `${ground()}${solid(el('rect', 'x="34" y="116" width="132" height="88" rx="8"'), '#ff9a5c', '#e0702c', -12, 0)}${row(4, (i) => rect(46 + i * 27, 132, 16, 26, '#fff1d6', 3))}${door(86, 28, 34)}${rect(24, 106, 152, 14, '#fff', 7)}${poly('M34 108a66 72 0 0 1 132 0z', '#a9e6ff')}${poly('M128 48a66 72 0 0 1 38 60h-22q0 -34 -16 -60z', '#6dbdf6')}${stroke('M100 36V106M100 36Q62 60 62 106M100 36Q138 60 138 106M42 76Q100 92 158 76', 4, '#fff')}${rect(94, 14, 12, 24, C.ink, 6)}${f(100, 78, { s: 0.7, mood: 'zen' })}`,
  // Le Baron：戴高礼帽、留翘胡子的男爵
  baron: `${ground()}${solid(path('M100 74c44 0 66 26 66 62s-22 68 -66 68s-66 -32 -66 -68s22 -62 66 -62z'), '#ff8fbf', '#e0568f', -10, -8)}${f(98, 124, { s: 0.92, mood: 'flat', look: [2, 1] })}<path d="M100 150q-14 -14 -30 -2q-10 8 -20 -4q0 24 26 24q18 0 24 -12q6 12 24 12q26 0 26 -24q-10 12 -20 4q-16 -12 -30 2z" fill="${C.ink}"/><circle cx="118" cy="124" r="21" fill="none" stroke="${C.yellow}" stroke-width="5"/>${stroke('M138 130q14 22 6 44', 4, C.yellow)}<ellipse cx="100" cy="82" rx="68" ry="14" fill="${C.ink}"/>${poly('M58 80L52 14q48 14 96 0L142 80z', C.ink)}${poly('M57 66h86l-1 14q-42 12 -84 0z', C.red)}`,
  // Heim：桑拿木桶，冒着热气
  heim: `${ground()}${stroke('M66 60q-14 -14 0 -28t0 -28M100 56q-14 -14 0 -28t0 -28M134 60q-14 -14 0 -28t0 -28', 9, '#fff')}${solid(path('M28 84h144l-14 112a10 10 0 0 1 -10 8h-96a10 10 0 0 1 -10 -8z'), '#e0a45c', '#b8783a', -12, 0)}${stroke('M62 90L70 200M100 90V200M138 90L130 200', 4, '#c98639')}<ellipse cx="100" cy="84" rx="73" ry="15" fill="#c98639"/><ellipse cx="100" cy="84" rx="60" ry="10" fill="#d9fbff"/>${rect(26, 108, 146, 10, C.ink, 5)}${rect(38, 180, 124, 10, C.ink, 5)}${f(98, 142, { s: 0.86, mood: 'zen' })}`,
  // NICE：竖大拇指
  nice: `${ground()}${solid(path('M84 98q22 -30 20 -68q0 -18 18 -18q26 0 26 34q0 20 -8 38h30q20 0 20 18q0 12 -10 16q8 6 5 17q-2 9 -12 12q6 7 2 16q-3 8 -13 10q3 6 0 13q-5 12 -22 12h-34q-14 0 -22 -8z'), C.yellow, '#f5a800', -6, -8)}${solid(el('rect', 'x="22" y="92" width="62" height="112" rx="14"'), C.teal, '#009c88', -8, 0)}${f(122, 124, { s: 0.74, mood: 'grin', look: [-3, 1] })}<circle cx="50" cy="180" r="8" fill="#fff"/>${burst(40, 48, 9, 24, 6, '#fff')}`,
  // Candyshop：一颗大糖卡在遮阳棚上
  candy: `${ground()}${rect(36, 122, 128, 82, '#fff', 6)}${rect(48, 152, 40, 34, '#a9e6ff', 5)}${door(108, 34, 48)}${row(6, (i) => poly(`M${28 + i * 24} 112h24v20a12 12 0 0 1 -24 0z`, i % 2 ? '#fff' : C.red))}${rect(24, 104, 152, 12, C.ink, 6)}${poly('M44 62L8 36q-6 26 8 30q-14 6 -6 30zM156 62L192 36q6 26 -8 30q14 6 6 30z', C.lime)}${solid(el('circle', 'cx="100" cy="60" r="50"'), '#ff8fbf', C.pink, -8, -6)}${stroke('M66 24q10 34 -6 66M134 24q-10 34 6 66', 7, '#fff')}${f(100, 56, { s: 0.82, mood: 'tongue' })}`,
};
for (const [k, body] of Object.entries(BAR_ART)) save(`bar-${k}`, 200, 220, `${/#t\d/.test(body) ? `<defs>${TREES}</defs>` : ''}${body}`);

const dots = MAP_BARS.map((b) => { const [x, y] = project(b.lng, b.lat); return `<path d="M${n(x)} ${n(y)}L${n(b.x)} ${n(b.y - 8)}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><circle cx="${n(x)}" cy="${n(y)}" r="10" fill="${C.ink}"/><circle cx="${n(x)}" cy="${n(y)}" r="4" fill="#fff"/>`; }).join('');
// 底图一张，字单独两张，页面上按语言叠一张：两种语言不用各存一份底图
save('map', W, H, `<defs>${TREES}${HOUSES}</defs>${base}${standing}${lupu}${nanpu}${afloat}${dots}`);
for (const [lang, draw] of [['zh', zhWords], ['en', enWords]]) {
  used.clear();
  const body = draw();
  if (NEED.size) { console.error(`地图上有新字，先跑：python3 scripts/map-data/glyphs.py "${[...new Set([...Object.keys(GLYPHS), ...NEED])].join('')}"`); process.exit(1); }
  save(`map-${lang}`, W, H, `<defs>${[...used].map((c) => `<path id="g${c.codePointAt(0).toString(36)}" d="${GLYPHS[c][1]}"/>`).join('')}</defs>${body}`);
}
