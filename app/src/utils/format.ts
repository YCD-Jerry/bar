/** 分 → 元 */
export const yuan = (fen: number | undefined) => ((fen ?? 0) / 100).toFixed(fen && fen % 100 ? 2 : 0);

const pad = (n: number) => String(n).padStart(2, '0');
const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
export function time(iso: string) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}月${d.getDate()}日 周${WEEK[d.getDay()]} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const PARTY_STATUS: Record<string, string> = {
  open: '招募中', full: '已满员', confirmed: '已成局', cancelled: '已取消', finished: '已结束',
};
export const ORDER_STATUS: Record<string, string> = {
  pending: '待支付', paid: '已支付', cancelled: '已取消', refunding: '退款中', refunded: '已退款', completed: '已完成',
};
