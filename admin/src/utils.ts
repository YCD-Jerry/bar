/** 各种状态 → 中文 + 徽章颜色 */
export const PARTY_STATUS: Record<string, [string, string]> = {
  open: ['招募中', 'blue'], full: ['已满员', 'yellow'], confirmed: ['已成局', 'green'], cancelled: ['已取消', 'gray'], finished: ['已结束', 'gray'],
};
export const ORDER_STATUS: Record<string, [string, string]> = {
  pending: ['待支付', 'yellow'], paid: ['已支付', 'blue'], cancelled: ['已取消', 'gray'], refunding: ['退款中', 'red'], refunded: ['已退款', 'gray'], completed: ['已完成', 'green'],
};

/** 埋点里的页面、事件、平台 → 中文 */
export const PAGE_NAME: Record<string, string> = {
  'pages/index/index': '首页', 'pages/map/map': '酒鬼地图', 'pages/games/games': '小游戏', 'pages/mine/mine': '我的',
  'pages/party/detail': '局详情', 'pages/bar/detail': '酒吧详情', 'pages/order/list': '我的订单', 'pages/order/detail': '订单详情',
  'pages/login/login': '登录', 'organizer/home': '组局人工作台', 'organizer/create': '发布新局', 'organizer/detail': '局管理（组局人）', 'organizer/apply': '申请组局人',
};
export const EVENT_NAME: Record<string, string> = {
  app_launch: '启动应用', page_view: '页面访问', game_play: '玩小游戏', map_marker_tap: '地图点酒吧', join_click: '点击报名', share: '分享',
};
export const PLAT: Record<string, string> = { 'mp-weixin': '微信小程序', app: 'APP', h5: '手机网页', web: '网页' };

const ROLE: Record<string, string> = { super: '超级管理员', operator: '运营', finance: '财务', support: '客服' };
/** 操作日志：把接口路径翻成一句人话，认不出的原样显示 */
export function auditText(action: string, b: Record<string, any> = {}): string {
  const [method, path = ''] = action.split(' ');
  const [what, id, act, more] = path.split('?')[0].replace(/^.*\/admin\//, '').split('/');
  if (what === 'users' && act === 'ban') return `${b.banned ? '封禁' : '解封'}用户 ${id}`;
  if (what === 'admins') return b.adminRole ? `把用户 ${id} 设为${ROLE[b.adminRole] ?? b.adminRole}` : `撤销用户 ${id} 的后台权限`;
  if (what === 'bars') return `${method === 'POST' ? '新增' : '修改'}酒吧「${b.name ?? id}」`;
  if (what === 'organizers') return `${b.approve ? '通过' : '拒绝'}组局人 ${id}`;
  if (what === 'parties' && act === 'cancel') return `强制取消局 ${id}，全员退款`;
  if (what === 'orders' && act === 'refund') return more ? `重试退款，订单 ${id}` : `退款，订单 ${id}，原因：${b.reason ?? '没写'}`;
  if (what === 'after-sales') return `${b.status === 'rejected' ? '驳回' : '解决'}售后 ${id}${b.refund ? '并退款' : ''}：${b.resolution ?? ''}`;
  return action;
}
