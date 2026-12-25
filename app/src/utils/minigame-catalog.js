// 小游戏目录和游戏色。放在主包：游戏厅首页（主包）和 minigames 分包都要用，
// 而小程序主包不能引用分包里的文件。

/**
 * 游戏目录：首页卡片和路由都读这里。hue 对应下面的 HUES（键名是历史遗留，实际色值以 HUES 为准）。
 * group 决定放在游戏厅的哪一组，adult 标记成人向。
 */
export const GAMES = [
  { id: 'grab', group: 'hands', name: '抓手指', en: 'GRAB', tag: '反应', players: '3–8 人', hue: 'pink', blurb: '口令一亮，掌心抓、手指逃' },
  { id: 'dice', group: 'hands', name: '骰盅', en: 'DICE', tag: '经典', players: '2 人起', hue: 'cyan', blurb: '摇一摇，吹牛比大小都能玩' },
  { id: 'number', group: 'hands', name: '数字炸弹', en: 'BOOM', tag: '心跳', players: '3 人起', hue: 'amber', blurb: '范围越猜越小，踩雷的喝' },
  { id: 'fuse', group: 'hands', name: '定时炸弹', en: 'FUSE', tag: '接龙', players: '4 人起', hue: 'coral', blurb: '答完快传，炸在谁手里谁喝' },
  { id: 'wolf', group: 'talk', name: '狼人杀', en: 'WOLF', tag: '推理', players: '6–12 人', hue: 'amber', blurb: '手机当法官，第一次玩也能开' },
  { id: 'likely', group: 'talk', name: '谁最有可能', en: 'WHO', tag: '指认', players: '4 人起', hue: 'sky', blurb: '倒数三二一，一起指一个人' },
  { id: 'truth', group: 'talk', name: '真心话大冒险', en: 'T / D', tag: '破冰', players: '2 人起', hue: 'violet', blurb: '三档尺度，从破冰到上头' },
  { id: 'dare', group: 'talk', name: '敢不敢', en: 'DARE', tag: '胆量', players: '3 人起', hue: 'orange', blurb: '做到了加注，认罚的全喝' },
  { id: 'spy', group: 'talk', name: '谁是卧底', en: 'SPY', tag: '推理', players: '4–12 人', hue: 'lime', blurb: '一桌人里藏着拿错词的人' },
  { id: 'garden', group: 'talk', name: '逛三园', en: 'BEAT', tag: '节奏', players: '3 人起', hue: 'green', blurb: '跟着节拍说，越说越快' },
  { id: 'boss', group: 'talk', name: '听我的', en: 'BOSS', tag: '暧昧', players: '2 人', hue: 'plum', blurb: '猜拳赢的人，说了算', adult: true },
  { id: 'emoji', group: 'quiz', name: '表情猜词', en: 'EMOJI', tag: '抢答', players: '2 人起', hue: 'amber', blurb: '几个表情，猜一个词' },
  { id: 'flag', group: 'quiz', name: '猜国旗', en: 'FLAG', tag: '抢答', players: '2 人起', hue: 'cyan', blurb: '十秒认一面国旗' },
  { id: 'riddle', group: 'quiz', name: '脑筋急转弯', en: 'RIDDLE', tag: '抢答', players: '3 人起', hue: 'pink', blurb: '谁先喊对，谁点人喝' },
  { id: 'wheel', group: 'tool', name: '大转盘', en: 'SPIN', tag: '工具', players: '几个人都行', hue: 'coral', blurb: '罚什么、罚谁，转了算' },
  { id: 'sign', group: 'tool', name: '举牌', en: 'SIGN', tag: '工具', players: '一个人就行', hue: 'lime', blurb: '太吵了，用手机喊话' },
];

/** 成人向游戏的总开关：打包时设 VITE_ADULT_GAMES=off，游戏厅不显示，直接打开链接也进不去。 */
export const ADULT_GAMES = import.meta.env?.VITE_ADULT_GAMES !== 'off';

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
  sky: ['#5cc8ff', INK],
  orange: ['#ff8a1f', INK],
  green: ['#2ecc71', INK],
  plum: ['#a3155f', '#ffffff'],
};

/** 带排行榜的竞速小游戏（成绩上传后端）。 */
export const RANKED_GAMES = [
  { id: 'cheers', group: 'hands', name: '手速干杯', en: 'RANK', tag: '排行榜', players: '单人', hue: 'gold', blurb: '20 秒点酒杯，冲全服榜单' },
];

export function hueStyle(hue) {
  const [c, on] = HUES[hue] || HUES.pink;
  return `--hue:${c};--on:${on};`;
}

/**
 * 游戏厅的分组，每组里能玩的游戏。
 * @type {Array<{ id: string, name: string, games: Array<{ id: string, name: string, players: string, hue: string, blurb: string, adult?: boolean }> }>}
 */
export const HALL = [
  { id: 'hands', name: '动手' },
  { id: 'talk', name: '开口' },
  { id: 'quiz', name: '抢答' },
  { id: 'tool', name: '帮手' },
].map((g) => ({ ...g, games: [...GAMES, ...RANKED_GAMES].filter((x) => x.group === g.id && (ADULT_GAMES || !x.adult)) }));
