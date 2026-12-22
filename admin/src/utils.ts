/** 各种状态 → 中文 + 徽章颜色 */
export const PARTY_STATUS: Record<string, [string, string]> = {
  open: ['招募中', 'blue'], full: ['已满员', 'yellow'], confirmed: ['已成局', 'green'], cancelled: ['已取消', 'gray'], finished: ['已结束', 'gray'],
};
export const ORDER_STATUS: Record<string, [string, string]> = {
  pending: ['待支付', 'yellow'], paid: ['已支付', 'blue'], cancelled: ['已取消', 'gray'], refunding: ['退款中', 'red'], refunded: ['已退款', 'gray'], completed: ['已完成', 'green'],
};
