// 第三轮：黑白小符号。画布都是 200×200，只用两种颜色：i 是黑，p 是白。
// 每个符号只有一处是死的，body 的形状和材质都可以换。
let uid = 0;
const INK = '#0b0b0c';
const PAPER = '#fff';

const pill = (cx, cy, w, h, f) => `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2}" fill="${f}"/>`;
const dot = (cx, cy, r, f) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}"/>`;

/** 同一个轮廓的四种皮：实心、线框、条纹、毛。 */
export function skin(d, kind = 'solid', i = INK, p = PAPER) {
  if (kind === 'line') return `<path d="${d}" fill="${p}" stroke="${i}" stroke-width="9" stroke-linejoin="round" fill-rule="evenodd"/>`;
  if (kind === 'fur') return `<path d="${d}" fill="${i}" stroke="${i}" stroke-width="20" stroke-dasharray="3.2 4.6" stroke-linejoin="bevel" fill-rule="evenodd"/>`;
  if (kind === 'stripe') {
    const id = `st${uid++}`;
    const bars = Array.from({ length: 16 }, (_, n) => `<path d="M-100 ${n * 26 - 60}L300 ${n * 26 - 140}" stroke="${i}" stroke-width="13"/>`).join('');
    return `<clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath><path d="${d}" fill="${p}" fill-rule="evenodd"/><g clip-path="url(#${id})">${bars}</g><path d="${d}" fill="none" stroke="${i}" stroke-width="9" stroke-linejoin="round"/>`;
  }
  return `<path d="${d}" fill="${i}" fill-rule="evenodd"/>`;
}

const circle = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const BALL = circle(100, 100, 84);
const BOTTLE = 'M82 8h36a8 8 0 0 1 8 8v34c0 16 26 22 26 52v74a16 16 0 0 1 -16 16h-72a16 16 0 0 1 -16 -16v-74c0 -30 26 -36 26 -52v-34a8 8 0 0 1 8 -8z';
const BLOCK = 'M42 48a36 36 0 0 1 36 -36h44a36 36 0 0 1 36 36v104a36 36 0 0 1 -36 36h-44a36 36 0 0 1 -36 -36z';
const TOAST = 'M44 184a14 14 0 0 1 -14 -14v-76c-30 -30 -4 -76 40 -76h60c44 0 70 46 40 76v76a14 14 0 0 1 -14 14z';

// ---------------------------------------------------------------- 八个零件
/** 1 一只眼躺着，一只眼站着 */
const eyesHV = (c, x = 100, y = 100, s = 1) => pill(x - 26 * s, y, 54 * s, 21 * s, c) + pill(x + 42.5 * s, y, 21 * s, 54 * s, c);
/** 2 两只眼共用一个眼珠 */
const eyesShared = (i, p, x = 100, y = 100, r = 46) => {
  const o = r * 0.62, h = Math.sqrt(r * r - o * o);
  return `${dot(x - o, y, r, p)}${dot(x + o, y, r, p)}<path d="M${x} ${y - h}A${r} ${r} 0 0 1 ${x} ${y + h}A${r} ${r} 0 0 1 ${x} ${y - h}z" fill="${i}"/>`;
};
/** 5 眉毛一笔拐成鼻子 */
const oneLine = (c, w = 17) => `<path d="M38 78C52 50 104 42 106 82V128C106 146 84 148 78 136" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>${dot(68, 98, 11, c)}${dot(142, 98, 11, c)}`;

/** 3 本该有脸的地方是个洞 */
const holeBody = (r = 42) => `M56 143A78 78 0 1 1 144 143V182a9 9 0 0 1 -9 9H121a9 9 0 0 1 -9 -9V161H88V182a9 9 0 0 1 -9 9H65a9 9 0 0 1 -9 -9z${circle(100, 80, r)}`;
/** 4 比六的手 */
const six = 'M52 128L16 82A20 20 0 0 1 47 57L67 82A10 10 0 0 1 87 80A10 10 0 0 1 107 80A10 10 0 0 1 127 80L141 24A19.5 19.5 0 0 1 179 32L161 128C156 172 138 192 106 192C76 192 60 168 52 128z';
const sixFace = (gap, eye) => `<path d="M87 70V102M107 70V102" fill="none" stroke="${gap}" stroke-width="4.5"/>${dot(82, 134, 9.5, eye)}${dot(130, 134, 9.5, eye)}`;
/** 6 整个身子弯下来，头垂着 */
const droop = (top = 14, end = 122, w = 60) => {
  const R = 74, L = 100 - R, r = R - w;
  return `M${L} 190V${top + R}A${R} ${R} 0 0 1 ${100 + R} ${top + R}V${end}A${w / 2} ${w / 2} 0 0 1 ${100 + r} ${end}V${top + R}A${r} ${r} 0 0 0 ${100 - r} ${top + R}V190z`;
};
const droopEyes = (c, y = 120) => dot(130, y, 7.5, c) + dot(156, y, 7.5, c);
/** 7 拦腰切开，上半截滑出去 */
const slip = (kind, d, cut, by, eyes, i, p) => {
  const a = `cl${uid++}`;
  const edge = kind === 'line' || kind === 'stripe' ? `<clipPath id="${a}s"><path d="${d}"/></clipPath><path d="M-20 ${cut}H220" stroke="${i}" stroke-width="9" clip-path="url(#${a}s)"/>` : '';
  const half = skin(d, kind, i, p) + edge;
  return `<clipPath id="${a}"><path d="M-40 -40H240V${cut + 0.5}H-40z"/></clipPath><clipPath id="${a}b"><path d="M-40 ${cut}H240V240H-40z"/></clipPath>
<g transform="translate(${-by / 2} 0)"><g clip-path="url(#${a}b)">${half}</g></g><g transform="translate(${by / 2} 0)"><g clip-path="url(#${a})">${half}${eyes}</g></g>`;
};
/** 8 眼睛低到脚边，剩下全是脑门 */
const dome = (x = 36, y = 10, w = 128, h = 180) => `M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}z`;
const lowEyes = (c, a = 62, b = 138, y = 168, r = 13) => dot(a, y, r, c) + dot(b, y, r, c);

/** name 只作编号旁的称呼；mark 是符号本体；skins 是换了身子和材质的三个样子。 */
export const symbols = [
  {
    id: 'hv', name: '横竖眼', note: '一只眼躺着，一只眼站着',
    mark: (i = INK, p = PAPER) => skin(BALL, 'solid', i, p) + eyesHV(p, 100, 100, 1.12),
    skins: (i = INK, p = PAPER) => [skin(BOTTLE, 'line', i, p) + eyesHV(i, 100, 128, 0.72), skin(BALL, 'fur', i, p) + eyesHV(p), skin(TOAST, 'solid', i, p) + eyesHV(p, 100, 84, 0.9)],
  },
  {
    id: 'share', name: '共眼', note: '两只眼，共用一个眼珠',
    mark: (i = INK, p = PAPER) => `${dot(68, 100, 67, i)}${dot(132, 100, 67, i)}${eyesShared(i, p, 100, 100, 50)}`,
    skins: (i = INK, p = PAPER) => [skin(BOTTLE, 'solid', i, p) + eyesShared(i, p, 100, 122, 27), skin(BALL, 'fur', i, p) + eyesShared(i, p, 100, 92, 38), `${skin(TOAST, 'stripe', i, p)}${dot(76, 88, 47, i)}${dot(124, 88, 47, i)}${eyesShared(i, p, 100, 88, 38)}`],
  },
  {
    id: 'hole', name: '空脸', note: '该长脸的地方，是个洞',
    mark: (i = INK, p = PAPER) => skin(holeBody(), 'solid', i, p),
    skins: (i = INK, p = PAPER) => [skin(`${BOTTLE}${circle(100, 126, 28)}`, 'solid', i, p), skin(holeBody(38), 'fur', i, p), skin(holeBody(), 'stripe', i, p)],
  },
  {
    id: 'six', name: '六', note: '比个六，手就是身子',
    mark: (i = INK, p = PAPER) => skin(six, 'solid', i, p) + sixFace(p, p),
    skins: (i = INK, p = PAPER) => [skin(six, 'line', i, p) + sixFace(i, i), skin(six, 'fur', i, p) + sixFace(p, p), skin(six, 'stripe', i, p) + dot(82, 134, 17, i) + dot(130, 134, 17, i) + sixFace('none', p)],
  },
  {
    id: 'line', name: '一笔脸', note: '眉毛拐个弯，就成了鼻子',
    mark: (i = INK) => `<g transform="translate(100 100) scale(1.32) translate(-94 -96)">${oneLine(i, 18)}</g>`,
    skins: (i = INK, p = PAPER) => [skin(BOTTLE, 'line', i, p) + `<g transform="translate(50 66) scale(.54)">${oneLine(i, 20)}</g>`, skin(BALL, 'fur', i, p) + `<g transform="translate(12 6)scale(.92)">${oneLine(p)}</g>`, skin(TOAST, 'solid', i, p) + `<g transform="translate(14 2)scale(.92)">${oneLine(p)}</g>`],
  },
  {
    id: 'droop', name: '垂头', note: '整个身子弯下来，头挂着',
    mark: (i = INK, p = PAPER) => skin(droop(), 'solid', i, p) + droopEyes(p),
    skins: (i = INK, p = PAPER) => [skin(droop(14, 150), 'line', i, p) + droopEyes(i, 150), skin(droop(20, 104, 56), 'fur', i, p) + droopEyes(p, 104), skin(droop(), 'stripe', i, p) + `${dot(143, 121, 24, i)}${droopEyes(p)}`],
  },
  {
    id: 'slip', name: '滑头', note: '拦腰切开，上半截滑出去了',
    mark: (i = INK, p = PAPER) => slip('solid', BLOCK, 104, 46, dot(78, 68, 12, p) + dot(122, 68, 12, p), i, p),
    skins: (i = INK, p = PAPER) => [slip('line', BOTTLE, 132, 26, dot(84, 108, 7, i) + dot(116, 108, 7, i), i, p), slip('fur', circle(100, 100, 74), 104, 38, dot(76, 72, 11, p) + dot(124, 72, 11, p), i, p), slip('stripe', TOAST, 104, 34, dot(70, 72, 18, i) + dot(130, 72, 18, i) + dot(70, 72, 9, p) + dot(130, 72, 9, p), i, p)],
  },
  {
    id: 'low', name: '大脑门', note: '眼睛低到脚边，剩下全是脑门',
    mark: (i = INK, p = PAPER) => skin(dome(), 'solid', i, p) + lowEyes(p),
    skins: (i = INK, p = PAPER) => [skin(BOTTLE, 'line', i, p) + lowEyes(i, 72, 128, 172, 8), skin(dome(44, 20, 112, 160), 'fur', i, p) + lowEyes(p, 68, 132, 162, 10), skin(dome(16, 50, 168, 136), 'solid', i, p) + lowEyes(p, 46, 154, 166, 11)],
  },
];
