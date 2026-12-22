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

/** 口语化时间：今晚 22:00 / 明晚 22:00 / 周六 22:00 / 1月3日 22:00 */
export function when(iso: string) {
  const d = new Date(iso);
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(d) - day(new Date())) / 86400000);
  const night = d.getHours() >= 18;
  const date =
    diff === 0 ? (night ? '今晚' : '今天')
    : diff === 1 ? (night ? '明晚' : '明天')
    : diff > 1 && diff < 7 ? `周${WEEK[d.getDay()]}`
    : `${d.getMonth() + 1}月${d.getDate()}日`;
  return `${date} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 每个局固定一种桌布颜色，列表和详情一致 */
const TONES = ['#ffd400', '#ff8fbf', '#c6f432', '#5fdccb', '#ff9a5c'];
export const partyTone = (id: number) => TONES[id % TONES.length];
