// 小游戏目录和霓虹色。放在主包：游戏厅首页（主包）和 minigames 分包都要用，
// 而小程序主包不能引用分包里的文件。

/** 游戏目录：首页卡片和路由都读这里。hue 对应下面的 HUES。 */
export const GAMES = [
  { id: 'grab', name: '抓手指', en: 'GRAB', tag: '反应', players: '3–8 人', hue: 'pink', blurb: '口令一亮，掌心抓、手指逃' },
  { id: 'dice', name: '骰盅', en: 'DICE', tag: '经典', players: '2 人起', hue: 'cyan', blurb: '摇一摇，吹牛比大小都能玩' },
  { id: 'number', name: '数字炸弹', en: 'BOOM', tag: '心跳', players: '3 人起', hue: 'amber', blurb: '范围越猜越小，踩雷的喝' },
  { id: 'fuse', name: '定时炸弹', en: 'FUSE', tag: '接龙', players: '4 人起', hue: 'coral', blurb: '答完快传，炸在谁手里谁喝' },
  { id: 'truth', name: '真心话大冒险', en: 'T / D', tag: '破冰', players: '2 人起', hue: 'violet', blurb: '三档尺度，从破冰到上头' },
  { id: 'spy', name: '谁是卧底', en: 'SPY', tag: '推理', players: '4–12 人', hue: 'lime', blurb: '一桌人里藏着拿错词的人' },
];

/** 霓虹色：[主色, 发光色]。小程序不支持 color-mix()，所以发光色预先算好。 */
export const HUES = {
  pink: ['#ff4fa8', 'rgba(255, 79, 168, .5)'],
  cyan: ['#45e3ff', 'rgba(69, 227, 255, .5)'],
  amber: ['#ffbe3d', 'rgba(255, 190, 61, .5)'],
  coral: ['#ff7a55', 'rgba(255, 122, 85, .5)'],
  violet: ['#b08cff', 'rgba(176, 140, 255, .5)'],
  lime: ['#b9ff5c', 'rgba(185, 255, 92, .5)'],
  gold: ['#ffd96a', 'rgba(255, 217, 106, .5)'],
};

/** 带排行榜的竞速小游戏（成绩上传后端）。 */
export const RANKED_GAMES = [
  { id: 'cheers', name: '手速干杯', en: 'RANK', tag: '排行榜', players: '单人', hue: 'gold', blurb: '20 秒点酒杯，冲全服榜单' },
];

export function hueStyle(hue) {
  const [c, g] = HUES[hue] || HUES.pink;
  return `--hue:${c};--glow:${g};`;
}
