import { randomBytes } from 'crypto';

/** 订单号：时间戳 + 随机，示例 ZJ20261221153000A1B2C3 */
export function genOrderNo(prefix = 'ZJ'): string {
  const d = new Date();
  const p = (n: number, l = 2) => String(n).padStart(l, '0');
  const ts = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
  return `${prefix}${ts}${randomBytes(3).toString('hex').toUpperCase()}`;
}

export const yuan = (fen: number) => (fen / 100).toFixed(2);
