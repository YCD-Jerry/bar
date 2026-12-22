/**
 * 埋点：记录产品使用数据（启动次数、页面访问、功能使用），批量上报到 POST /track。
 * - 自动：app_launch（启动）、page_view（每次进入页面，见 main.ts 的全局 mixin）
 * - 手动：track('game_play', { score })、track('share', { partyId }) 等
 * 不收集任何敏感信息；deviceId 是本地随机生成的匿名 ID。
 */
const BASE = import.meta.env.VITE_API_BASE as string;
const DEVICE_KEY = 'zuju_device_id';
const queue: Array<{ event: string; page?: string; props?: Record<string, unknown> }> = [];
let timer: ReturnType<typeof setTimeout> | undefined;
let lastView = { page: '', at: 0 };

function platform() {
  let p = 'h5';
  // #ifdef MP-WEIXIN
  p = 'mp-weixin';
  // #endif
  // #ifdef APP-PLUS
  p = 'app';
  // #endif
  return p;
}

function deviceId(): string {
  let id = uni.getStorageSync(DEVICE_KEY) as string;
  if (!id) {
    id = `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    uni.setStorageSync(DEVICE_KEY, id);
  }
  return id;
}

export function flush() {
  if (timer) clearTimeout(timer);
  timer = undefined;
  if (!queue.length) return;
  const events = queue.splice(0, 50);
  const token = uni.getStorageSync('zuju_token');
  uni.request({
    url: `${BASE}/track`,
    method: 'POST',
    data: { deviceId: deviceId(), platform: platform(), events },
    header: token ? { Authorization: `Bearer ${token}` } : {},
    fail: () => queue.unshift(...events.slice(0, 50 - queue.length)), // 网络失败放回队列下次再发
  });
}

export function track(event: string, props?: Record<string, unknown>, page?: string) {
  if (import.meta.env.VITE_DEMO) return; // 演示版不上报
  queue.push({ event, page: page ?? currentPage(), props });
  if (queue.length >= 20) flush();
  else if (!timer) timer = setTimeout(flush, 5000);
}

function currentPage() {
  const pages = getCurrentPages();
  return pages.length ? (pages[pages.length - 1] as any).route ?? '' : '';
}

/** 页面 onShow 时调用（全局 mixin 已自动处理），同一页面 1 秒内只记一次 */
export function trackPageView() {
  const page = currentPage();
  if (!page) return;
  const now = Date.now();
  if (page === lastView.page && now - lastView.at < 1000) return;
  lastView = { page, at: now };
  track('page_view', undefined, page);
}
