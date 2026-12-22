import { lang, t } from './i18n';

/** 分 → 元 */
export const yuan = (fen: number | undefined) => ((fen ?? 0) / 100).toFixed(fen && fen % 100 ? 2 : 0);

const pad = (n: number) => String(n).padStart(2, '0');
/** 状态的中文原文，显示时套一层 t() */
export const PARTY_STATUS: Record<string, string> = {
  open: '招募中', full: '已满员', confirmed: '已成局', cancelled: '已取消', finished: '已结束',
};
export const ORDER_STATUS: Record<string, string> = {
  pending: '待支付', paid: '已支付', cancelled: '已取消', refunding: '退款中', refunded: '已退款', completed: '已完成',
};

const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** 英文用 12 小时制：22:00 → 10 PM，04:30 → 4:30 AM */
const clock12 = (h: number, m: number) => `${h % 12 || 12}${m ? `:${pad(m)}` : ''} ${h % 24 < 12 ? 'AM' : 'PM'}`;

/** 口语化时间：今晚 22:00 / 明晚 22:00 / 周六 22:00 / 1月3日 22:00；英文 Tonight at 10 PM / Sat at 10 PM / Jan 3 at 10 PM */
export function when(iso: string) {
  const d = new Date(iso);
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(d) - day(new Date())) / 86400000);
  const night = d.getHours() >= 18;
  const en = lang.value === 'en';
  const clock = en ? clock12(d.getHours(), d.getMinutes()) : `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (diff === 0) return t(night ? '今晚 {t}' : '今天 {t}', { t: clock });
  if (diff === 1) return t(night ? '明晚 {t}' : '明天 {t}', { t: clock });
  const soon = diff > 1 && diff < 7;
  if (en) return `${soon ? DAYS[d.getDay()] : `${MONTHS[d.getMonth()]} ${d.getDate()}`} at ${clock}`;
  return `${soon ? `周${WEEK[d.getDay()]}` : `${d.getMonth() + 1}月${d.getDate()}日`} ${clock}`;
}

/** 写清几月几号的时间：12月23日 00:00 / Dec 23 at 12 AM。过了零点说“明天”容易弄错一天，到店时间都用这个 */
export function dateTime(iso: string) {
  const d = new Date(iso);
  return lang.value === 'en'
    ? `${MONTHS[d.getMonth()]} ${d.getDate()} at ${clock12(d.getHours(), d.getMinutes())}`
    : `${d.getMonth() + 1}月${d.getDate()}日 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 营业时间，后台填的是 20:00–02:00 这种写法。英文换成 8 PM–2 AM。 */
export const hours = (s: string) => (lang.value === 'zh' ? s : s.replace(/(\d{1,2}):(\d{2})/g, (_, h, m) => clock12(Number(h), Number(m))));

/** 区加地址，中英文顺序相反 */
export const where = (b: { district: string; address: string }) => t('{district}，{address}', { district: t(b.district), address: b.address });

/** 每个局固定一种桌布颜色，列表和详情一致 */
const TONES = ['#ffd400', '#ff8fbf', '#c6f432', '#5fdccb', '#ff9a5c'];
export const partyTone = (id: number) => TONES[id % TONES.length];
