// 小游戏目录和游戏色。放在主包：游戏厅首页（主包）和 minigames 分包都要用，
// 而小程序主包不能引用分包里的文件。

/** 游戏目录：首页卡片和路由都读这里。hue 对应下面的 HUES（键名是历史遗留，实际色值以 HUES 为准）。 */
export const GAMES = [
  { id: 'grab', name: '抓手指', en: 'GRAB', tag: '反应', players: '3–8 人', hue: 'pink', blurb: '口令一亮，掌心抓、手指逃' },
  { id: 'dice', name: '骰盅', en: 'DICE', tag: '经典', players: '2 人起', hue: 'cyan', blurb: '摇一摇，吹牛比大小都能玩' },
  { id: 'number', name: '数字炸弹', en: 'BOOM', tag: '心跳', players: '3 人起', hue: 'amber', blurb: '范围越猜越小，踩雷的喝' },
  { id: 'fuse', name: '定时炸弹', en: 'FUSE', tag: '接龙', players: '4 人起', hue: 'coral', blurb: '答完快传，炸在谁手里谁喝' },
  { id: 'truth', name: '真心话大冒险', en: 'T / D', tag: '破冰', players: '2 人起', hue: 'violet', blurb: '三档尺度，从破冰到上头' },
  { id: 'spy', name: '谁是卧底', en: 'SPY', tag: '推理', players: '4–12 人', hue: 'lime', blurb: '一桌人里藏着拿错词的人' },
];

/** 游戏色：[底色, 底色上的文字色]。每个游戏整屏铺自己的颜色。 */
export const INK = '#111114';
export const HUES = {
  pink: ['#ff5fa2', INK],
  cyan: ['#2f5bff', '#ffffff'],
  amber: ['#ffd400', INK],
  coral: ['#ff4b2b', '#ffffff'],
  violet: ['#7a4dff', '#ffffff'],
  lime: ['#c6f432', INK],
  gold: ['#00c2a8', INK],
};

/** 带排行榜的竞速小游戏（成绩上传后端）。 */
export const RANKED_GAMES = [
  { id: 'cheers', name: '手速干杯', en: 'RANK', tag: '排行榜', players: '单人', hue: 'gold', blurb: '20 秒点酒杯，冲全服榜单' },
];

export function hueStyle(hue) {
  const [c, on] = HUES[hue] || HUES.pink;
  return `--hue:${c};--on:${on};`;
}
