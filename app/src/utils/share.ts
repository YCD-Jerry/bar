import type { Party } from '@/api/types';
import { t } from './i18n';
import { when, yuan } from './format';
import { say } from './screen';

const seats = (p: Party) => p.maxPeople - p.joinedCount - (p.offlineCount ?? 0);

/** 小程序转发到微信的卡片。打开的是客人看的那一页，不带任何只有组局人能看的信息 */
export const shareCard = (p: Party) => ({ title: t('{title}，{t}，一位 ¥{n}', { title: p.title, t: when(p.startAt), n: yuan(p.userPrice) }), path: `/pages/party/detail?id=${p.id}` });

/** 不在小程序里就复制一段文案，贴到哪儿都行 */
export function copyInvite(p: Party) {
  const left = seats(p);
  const lines = [p.title, `${when(p.startAt)}  ${p.bar?.name ?? ''}`, t(left > 0 ? '一位 ¥{n}，还剩 {m} 座' : '一位 ¥{n}', { n: yuan(p.userPrice), m: left }), t('没凑齐，钱原路退')];
  // #ifdef H5
  if (!import.meta.env.VITE_DEMO) lines.push(`${location.origin}${location.pathname}#/pages/party/detail?id=${p.id}`);
  // #endif
  uni.setClipboardData({ data: lines.join('\n'), showToast: false, success: () => say(t('文案复制好了'), { note: t('去群里贴一下') }), fail: () => say(t('没复制成'), { note: t('再点一次试试'), art: 'mate-lemon' }) });
}
