// 第二轮提案画板：三只怪家伙，各自的构图都不一样。
// node weird-boards.mjs <输出目录> <字体地址> <截图地址表.json> [第一轮的 canvas.json]
import fs from 'node:fs';
import { K, bend, leg, legsFace, legsGuy, mouthGuy, neckFoot, neckHead, neckKnot, rope, tooth } from '../../app/scripts/gen-mascot.mjs';

const [OUT, FONT, SHOTS, OLD] = process.argv.slice(2);
const shots = JSON.parse(fs.readFileSync(SHOTS, 'utf8'));
const N = K.neck, U = K.mouth, G = K.legs, W = 1200, H = 844;
const at = (x, y, s, b, r = 0, fx = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s * fx} ${s})">${b}</g>`;
const tx = (x, y, size, fill, s, anchor = 'middle', more = '') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Zuju, PingFang SC, sans-serif" font-weight="700" font-size="${size}" fill="${fill}" ${more}>${s}</text>`;
const box = (x, y, w, h, f, r = 44) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const clip = (id, x, y, w, h, b, r = 44) => `<clipPath id="${id}">${box(x, y, w, h, '#000', r)}</clipPath><g clip-path="url(#${id})">${b}</g>`;
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

// ---------------------------------------------------------------- 海报
const poster = {
  neck: (() => {
    const p = [[120, 780], [76, 660], [74, 470], [190, 352], [400, 356], [560, 300], [588, 170], [700, 84], [840, 140], [890, 330], [850, 560], [930, 730], [1090, 690], [1132, 500], [1130, 300], [1060, 150]];
    return `${rope(p, 70)}${tx(350, 640, 480, N.ink, '局')}${tx(850, 640, 480, N.ink, '序')}<path d="${bend(p, 2, 5)}" fill="none" stroke="${N.main}" stroke-width="70"/>${at(126, 806, 1.3, neckFoot())}${at(1050, 128, 1.5, neckHead(0.5), 0, -1)}`;
  })(),
  mouth: `${tooth(150, 60, 110, 190, -6)}${tooth(380, 34, 150, 220, 2)}${tooth(880, 40, 104, 200, 7)}<path d="M-60 250C80 120 1120 120 1260 250V900H-60z" fill="${U.main}"/><ellipse cx="600" cy="262" rx="520" ry="92" fill="${U.ink}"/><path d="M430 290C460 200 800 200 836 290C870 380 830 440 830 560V900H440V560C440 440 400 380 430 290z" fill="${U.tongue}"/>${tx(636, 560, 230, '#fff', '局')}${tx(636, 796, 230, '#fff', '序')}<ellipse cx="236" cy="560" rx="36" ry="42" fill="${U.ink}"/><ellipse cx="1010" cy="520" rx="36" ry="42" fill="${U.ink}"/>${[0, 1, 2].map((i) => line(`M${150 + i * 46} ${742 + i * 10}l${16 - i * 5} -34`, U.shade, 13)).join('')}`,
  legs: `${at(-330, 6, 0.74, legsGuy(1320, 15))}${at(1650, 284, 0.74, legsGuy(1640, 19), 0, -1)}${at(-120, 562, 0.74, legsGuy(1180, 14))}${tx(770, 414, 124, G.ink, '局序', 'middle', 'letter-spacing="24"')}`,
};

// ---------------------------------------------------------------- 图标
const icon = {
  neck: `<rect width="200" height="200" fill="${N.bg}"/>${rope([[-20, 190], [40, 176], [120, 190], [178, 150], [160, 92], [100, 84], [58, 120], [84, 164], [140, 140], [150, 70], [104, 40]], 40, [6])}${at(96, 54, 0.98, neckHead(0.5), 0, -1)}`,
  mouth: `<rect width="200" height="200" fill="${U.bg}"/>${tooth(38, 14, 28, 40, -6)}${tooth(74, 2, 34, 50, 2)}${tooth(136, 10, 26, 42, 7)}<path d="M-10 66C20 26 180 26 210 66V220H-10z" fill="${U.main}"/><ellipse cx="100" cy="66" rx="84" ry="25" fill="${U.ink}"/><path d="M80 66C88 52 144 52 152 68C160 90 148 100 148 130a27 27 0 0 1 -54 0C94 104 84 90 80 66z" fill="${U.tongue}"/>${line('M118 74C124 92 122 104 122 126', '#d9345a', 5)}<ellipse cx="42" cy="136" rx="11" ry="13" fill="${U.ink}"/><ellipse cx="172" cy="126" rx="11" ry="13" fill="${U.ink}"/>`,
  legs: `<rect width="200" height="200" fill="${G.bg}"/>${[24, 74, 124, 172].map((x, i) => leg(x, 130, 56, [-4, 2, -4, 0][i], i, G, 13)).join('')}<path d="M-10 -10H210V120C200 152 120 142 90 146C50 150 0 150 -10 120z" fill="${G.main}"/>${legsFace(134, 62, 0.92)}`,
};
/** 手机桌面，中间一格是我们。 */
const desk = (k, x, y) => `${Array.from({ length: 9 }, (_, i) => (i === 4 ? '' : box(x + (i % 3) * 140, y + Math.floor(i / 3) * 140, 116, 116, ['#c9ccd6', '#d6d9e1', '#bfc3cf'][i % 3], 28))).join('')}${at(x + 120, y + 120, 0.78, clip(`ic${k}`, 0, 0, 200, 200, icon[k], 46))}`;
const cap = (x, y, s, c = '#111114') => tx(x, y, 28, c, s, 'start');
const frame = `${box(48, 48, 500, 748, '#eceef3')}`;

// ---------------------------------------------------------------- 用在哪
const uses = {
  neck: `${frame}${desk('neck', 100, 92)}${at(84, 548, 0.52, neckKnot(0.2))}${at(322, 548, 0.52, `${at(110, 420, 1, neckFoot())}${rope([[110, 395], [126, 330], [84, 250], [124, 170], [220, 150], [262, 90], [200, 40], [140, 66]], 46)}${at(130, 74, 1, neckHead(0.9), 0, -1)}`)}
${clip('n1', 572, 48, 580, 362, `${box(572, 48, 580, 362, N.pale)}${rope([[680, 440], [684, 330], [626, 236], [690, 134], [860, 114], [1040, 134], [1100, 230], [1000, 312], [880, 316]], 34)}${box(664, 176, 400, 104, N.ink, 52)}${tx(864, 247, 50, '#fff', '立即报名')}${at(868, 314, 0.72, neckHead(0.4), 0, -1)}`)}${cap(604, 90, '绕着按钮走', N.ink)}
${clip('n2', 572, 434, 278, 362, `${box(572, 434, 278, 362, N.bg)}<path d="M640 560h142l-16 200a16 16 0 0 1 -16 14h-78a16 16 0 0 1 -16 -14z" fill="#fff" opacity=".75"/><path d="M645 620h132l-11 140a16 16 0 0 1 -16 14h-78a16 16 0 0 1 -16 -14z" fill="#ffb52e"/>${rope([[704, 760], [720, 660], [722, 560], [690, 510], [730, 480]], 20)}${at(738, 482, 0.55, neckHead(0.5))}`)}${cap(604, 476, '吸管', N.ink)}
${clip('n3', 874, 434, 278, 362, `${box(874, 434, 278, 362, N.main)}${rope([[860, 760], [940, 700], [1060, 720], [1100, 640], [1010, 600], [940, 650], [1000, 700], [1090, 580], [1050, 530]], 40, [5], { ...N, main: N.bg, shade: '#8fc6e8' })}${at(1044, 528, 0.85, neckHead(0.5, { ...N, main: N.bg, shade: '#8fc6e8' }), 0, -1)}`)}${cap(906, 476, '杯垫', '#fff')}`,
  mouth: `${frame}${desk('mouth', 100, 92)}${at(84, 528, 0.56, mouthGuy(40))}${at(306, 528, 0.56, mouthGuy(230))}
${box(572, 48, 580, 362, U.bg)}<path d="M700 160h324a62 62 0 0 1 0 124h-324a62 62 0 0 1 0 -124z" fill="${U.main}"/><path d="M900 270h110v44a55 55 0 0 1 -110 0z" fill="${U.tongue}"/>${line('M955 282v38', '#d9345a', 7)}${tooth(706, 122, 26, 42, -6)}${tooth(748, 112, 32, 52, 2)}${tooth(980, 120, 24, 44, 7)}<path d="M700 160h324a62 62 0 0 1 58 40h-440a62 62 0 0 1 58 -40z" fill="${U.main}"/>${tx(862, 242, 52, U.bg, '立即报名')}${cap(604, 90, '按钮会吐舌头', U.main)}
${box(572, 434, 278, 362, U.pale)}<path d="M628 566h166l-20 194a18 18 0 0 1 -18 16h-90a18 18 0 0 1 -18 -16z" fill="${U.main}"/>${tooth(652, 526, 20, 34, -6)}${tooth(686, 516, 26, 44, 2)}${tooth(746, 524, 18, 36, 7)}<ellipse cx="711" cy="566" rx="84" ry="20" fill="${U.main}"/><ellipse cx="711" cy="565" rx="70" ry="13" fill="${U.ink}"/><path d="M694 566C698 556 742 556 746 568C750 584 744 596 744 622a19 19 0 0 1 -38 0C706 600 698 590 694 566z" fill="${U.tongue}"/><ellipse cx="664" cy="650" rx="8" ry="10" fill="${U.ink}"/><ellipse cx="762" cy="642" rx="8" ry="10" fill="${U.ink}"/>${cap(604, 476, '杯子', U.bg)}
${clip('m3', 874, 434, 278, 362, `${box(874, 434, 278, 362, U.main)}<ellipse cx="1013" cy="548" rx="112" ry="26" fill="${U.ink}"/><path d="M930 548h166v196l-14 -12l-14 12l-14 -12l-14 12l-13 -12l-14 12l-14 -12l-14 12l-14 -12l-14 12l-13 -12l-14 12z" fill="${U.tongue}"/>${tx(1013, 636, 46, '#fff', '今晚')}${tx(1013, 696, 46, '#fff', '22:00')}`)}${cap(906, 476, '入场票', U.bg)}`,
  legs: `${frame}${desk('legs', 100, 92)}${at(76, 566, 0.52, legsGuy(330, 5))}${at(286, 566, 0.52, legsGuy(420, 7))}
${box(572, 48, 580, 362, G.pale)}${[690, 780, 940, 1030].map((x, i) => leg(x, 250, 118 - (i % 2) * 12, [-12, 10, -10, 12][i], i + 1, G, 16)).join('')}${box(632, 124, 460, 140, G.main, 40)}${tx(664, 188, 44, G.ink, '周末电音局', 'start')}${tx(664, 234, 26, G.ink, '今晚 22:00', 'start')}${tx(1062, 200, 50, G.ink, '¥138', 'end')}${cap(604, 90, '卡片自己走过来', G.ink)}
${clip('l2', 572, 434, 580, 170, `${box(572, 434, 580, 170, G.bg)}${at(500, 486, 0.29, legsGuy(2100, 29))}`)}${cap(604, 480, '手环', '#fff')}
${clip('l3', 572, 628, 580, 168, `${box(572, 628, 580, 168, G.sun)}${[840, 1000].map((x, i) => leg(x, 716, 62, [-8, 8][i], i * 4, G, 14)).join('')}${box(790, 654, 264, 84, G.bg, 24)}${tx(922, 714, 54, '#fff', '局序')}`)}${cap(604, 672, '桌牌', G.ink)}`,
};
const bg = { neck: N.bg, mouth: U.bg, legs: G.bg };
const names = { neck: '长脖', mouth: '大嘴', legs: '多腿' };

const page = (title, w, h, color, body) => `<!doctype html>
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
<div style="position:relative;overflow:hidden;width:${w}px;height:${h}px;background:${color}">${body}</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
`;
const art = (t, b) => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${t}" style="display:block">${b}</svg>`;
const phone = (k, n, t) => page(t, 390, 844, bg[k], `<img src="${shots[`${k}-${n}`]}" alt="${t}" style="display:block;width:390px;height:844px"><div style="position:absolute;left:132px;top:12px;width:126px;height:37px;border-radius:19px;background:#000000"></div>`);

fs.mkdirSync(OUT, { recursive: true });
const index = OLD ? JSON.parse(fs.readFileSync(OLD, 'utf8')) : { v: 3, createdOnFiles: { v: 1, at: new Date().toISOString() }, title: '局序专属设计语言', boards: {}, order: [], notes: {}, designSystems: [] };
index.pages = [{ id: 'r2', name: '第二轮：怪家伙' }, { id: 'r1', name: '第一轮' }];
index.launch = { view: 'canvas', page: 'r2' };
for (const o of [...Object.values(index.boards), ...Object.values(index.notes)]) o.page ??= 'r1';
['mouth', 'legs', 'neck'].forEach((k, r) => {
  const y = r * 1240; let x = 0;
  const add = (n, w, t, src) => { const f = `W-${k}-${n}.dc.html`; fs.writeFileSync(`${OUT}/${f}`, src); index.boards[f] = { x, y, w, h: 844, title: t, page: 'r2' }; if (!index.order.includes(f)) index.order.push(f); x += w + 80; };
  const t = names[k];
  add('poster', W, `${t}`, page(t, W, H, bg[k], art(t, poster[k])));
  add('home', 390, `${t} 首页`, phone(k, 'home', `${t} 首页`));
  add('mine', 390, `${t} 我的`, phone(k, 'mine', `${t} 我的`));
  add('uses', W, `${t} 用在哪`, page(`${t} 用在哪`, W, H, '#ffffff', art(`${t} 用在哪`, uses[k])));
});
fs.writeFileSync(`${OUT}/canvas.json`, JSON.stringify(index, null, 1));
