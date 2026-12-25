import { ref } from 'vue';
import { EN } from '@/locale/en';

/**
 * 中英双语。代码里直接写中文原文：t('还剩 {n} 座', { n })，英文在 src/locale/en.ts（小游戏在 minigames/content.en.js）。
 * 漏译时显示中文原文，tests/i18n.test.js 会拦住。
 */
export type Lang = 'zh' | 'en';
type Vars = Record<string, string | number>;
/** 英文可以是一句话，也可以是函数：单复数、语序不同时用函数。 */
export type Entry = string | ((v: any) => string);

const KEY = 'zuju_lang';
function detect(): Lang {
  const saved = uni.getStorageSync(KEY);
  if (saved === 'zh' || saved === 'en') return saved;
  // 没选过就跟着手机走：中文手机用中文，其他一律英文
  return /^zh/i.test(uni.getSystemInfoSync().language || 'zh') ? 'zh' : 'en';
}

export const lang = ref<Lang>(detect());
/** 小游戏在分包里，进游戏时才把那部分英文并进来。 */
export const addEnglish = (more: Record<string, Entry>) => void Object.assign(EN, more);

const fill = (s: string, v?: Vars) => (v ? s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? '')) : s);
export function t(zh: string, v?: Vars): string {
  if (lang.value === 'zh') return fill(zh, v);
  const en = EN[zh];
  return typeof en === 'function' ? en(v ?? {}) : fill(en ?? zh, v);
}
/** 后端返回的提示是中文。英文界面里没有对应译文时，给一句通用的，不把中文甩给用户。 */
export function tServer(message: string): string {
  if (lang.value === 'zh' || !/[\u4e00-\u9fff]/.test(message)) return message;
  return message in EN ? t(message) : t('出了点问题，再试一次');
}

const TITLES: Record<string, string> = {
  'pages/index/index': '今晚组局', 'pages/map/map': '酒鬼地图', 'pages/games/games': '游戏厅', 'pages/mine/mine': '我的', 'pages/settings/settings': '设置',
  'pages/login/login': '登录', 'pages/party/detail': '局详情', 'pages/bar/detail': '酒吧', 'pages/order/list': '我的订单', 'pages/order/detail': '订单详情',
  'organizer/home': '组局人工作台', 'organizer/apply': '成为组局人', 'organizer/create': '发新局', 'organizer/detail': '局管理', 'organizer/earnings': '每桌收入',
  'minigames/grab': '抓手指', 'minigames/dice': '骰盅', 'minigames/number': '数字炸弹', 'minigames/fuse': '定时炸弹', 'minigames/truth': '真心话大冒险', 'minigames/spy': '谁是卧底', 'minigames/wolf': '狼人杀', 'minigames/cheers': '手速干杯',
  'minigames/likely': '谁最有可能', 'minigames/dare': '敢不敢', 'minigames/garden': '逛三园', 'minigames/riddle': '脑筋急转弯', 'minigames/emoji': '表情猜词', 'minigames/flag': '猜国旗', 'minigames/boss': '听我的', 'minigames/wheel': '大转盘', 'minigames/sign': '举牌',
};
const TABS: [route: string, text: string][] = [['pages/index/index', '组局'], ['pages/map/map', '地图'], ['pages/games/games', '游戏'], ['pages/mine/mine', '我的']];

/** 系统画的部分（页面标题、底部标签）不归 Vue 管，每个页面显示时补一次，见 main.ts。 */
export function localizeChrome() {
  const pages = getCurrentPages();
  const route = (pages[pages.length - 1] as any)?.route as string | undefined;
  if (!route) return;
  if (TITLES[route]) uni.setNavigationBarTitle({ title: t(TITLES[route]), fail: () => undefined } as any);
  // 小程序只允许在标签页里改标签文字
  if (TABS.some(([r]) => r === route)) TABS.forEach(([, text], index) => uni.setTabBarItem({ index, text: t(text), fail: () => undefined } as any));
}

/** 日期选择器这类系统组件的按钮文字。只有网页能随时换，APP 换语言会重启，小程序跟着微信走。 */
function localizeBuiltins() {
  // #ifdef H5
  uni.setLocale(lang.value === 'zh' ? 'zh-Hans' : 'en');
  document.documentElement.lang = lang.value === 'zh' ? 'zh-CN' : 'en';
  // #endif
}
localizeBuiltins();

export function setLang(next: Lang) {
  lang.value = next;
  uni.setStorageSync(KEY, next);
  localizeBuiltins();
  localizeChrome();
}

/** 问一句再动手。微信的按钮最多四个字符，所以英文只用 Yes / No，问题要写成能用 Yes 回答的。 */
export const ask = (title: string, content: string) =>
  new Promise<boolean>((resolve) =>
    uni.showModal({ title, content, confirmText: t('确定'), cancelText: t('再想想'), success: (r) => resolve(!!r.confirm), fail: () => resolve(false) }),
  );
