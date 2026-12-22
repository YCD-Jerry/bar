import { reactive } from 'vue';

/**
 * 屏幕信息和“岛”。
 * 顶部开孔分三种：灵动岛（状态栏 51px 以上的 iPhone）、刘海（44–50px 的 iPhone）、其他。
 * 安卓的挖孔位置各家不一样，不去猜，一律按“其他”处理：只让出状态栏。
 */
const sys = uni.getSystemInfoSync();
type Cutout = 'island' | 'notch' | 'none';

function detect(): Cutout {
  // #ifdef H5
  const forced = (window as any).__CUTOUT__ as Cutout | undefined; // 试玩版的手机模型会指定
  if (forced) return forced;
  // #endif
  const top = sys.statusBarHeight || 0;
  if (sys.platform !== 'ios' || top < 44) return 'none';
  return top > 50 ? 'island' : 'notch';
}

export const screen = {
  w: sys.windowWidth,
  h: sys.windowHeight,
  /** 状态栏高度，已经包含刘海和灵动岛 */
  top: sys.statusBarHeight || 0,
  bottom: sys.safeAreaInsets?.bottom || 0,
  cutout: detect(),
  /** 岛撑开后最宽多少 */
  isle: Math.min(sys.windowWidth - 24, 350),
};

// #ifdef MP-WEIXIN
// 小程序右上角有胶囊，岛撑开时要躲开它
screen.isle = Math.floor(Math.min(screen.isle, (uni.getMenuButtonBoundingClientRect().left - sys.windowWidth / 2) * 2 - 12));
// #endif

export const isle = reactive({ on: false, text: '', note: '', art: '' });
let timer: ReturnType<typeof setTimeout> | undefined;

/** 从岛里说一句话，代替系统 toast。灵动岛和刘海会往下撑开，其他手机从状态栏下面落下来。 */
export function say(text: string, { note = '', art = 'mate-beer', ms = 2200 } = {}) {
  clearTimeout(timer);
  Object.assign(isle, { on: true, text, note, art });
  timer = setTimeout(() => (isle.on = false), ms);
}
