import { http, request } from './request';
import type { Bar, Earnings, Order, Party, User } from './types';

/** 所有后端接口集中在这里，页面只调这里的函数 */
export const api = {
  // 登录
  wechatLogin: (code: string) => http.post<{ token: string; user: User }>('/auth/wechat', { code }),
  sendSms: (phone: string) => http.post<{ sent: boolean; devCode?: string }>('/auth/sms/send', { phone }),
  smsLogin: (phone: string, code: string) => http.post<{ token: string; user: User }>('/auth/sms/login', { phone, code }),
  refreshToken: () => http.post<{ token: string; user: User }>('/auth/refresh'),
  me: () => http.get<User>('/users/me'),
  updateMe: (body: { nickname: string }) => http.put<User>('/users/me', body),

  // C 端
  parties: (q: { barId?: number; district?: string; date?: string; page?: number } = {}) => http.get<Party[]>('/parties', q),
  party: (id: number) => http.get<Party>(`/parties/${id}`),
  bars: () => http.get<Bar[]>('/bars'),
  bar: (id: number) => http.get<Bar & { parties: Party[] }>(`/bars/${id}`),
  barMap: (q: Record<string, number | string> = {}) => http.get<Bar[]>('/bars/map', q),

  createOrder: (partyId: number, arriveAt?: string) => http.post<Order>('/orders', { partyId, arriveAt }),
  myOrders: () => http.get<Order[]>('/orders'),
  order: (no: string) => http.get<Order>(`/orders/${no}`),
  orderQuietly: (no: string) => request<Order>('GET', `/orders/${no}`, undefined, { silent: true }),
  prepay: (no: string, channel: 'jsapi' | 'app' | 'h5') => http.post<{ provider: string; params: any }>(`/orders/${no}/pay`, { channel }),
  mockPay: (no: string) => http.post<Order>(`/payments/mock/confirm/${no}`),
  cancelOrder: (no: string) => http.post<Order>(`/orders/${no}/cancel`),
  arrive: (no: string) => http.post<Order>(`/orders/${no}/arrive`),
  pickupCode: (no: string) => request<{ code: string; partyId: number; refreshIn: number; waitHintMin: number }>('GET', `/orders/${no}/code`, undefined, { silent: true }),
  afterSale: (body: { orderNo: string; category: string; content: string }) => http.post('/after-sales', body),

  // 小游戏
  submitScore: (gameKey: string, score: number) => http.post('/games/scores', { gameKey, score }),
  leaderboard: (gameKey: string) => http.get<Array<{ userId: number; best: number; nickname: string }>>(`/games/${gameKey}/leaderboard`),

  // B 端
  applyOrganizer: (body: { barId: number; realName: string; wechatId?: string }) => http.post('/organizer/apply', body),
  pricing: () => http.get<{ quote: number; quoteMax: number; serviceFee: number }>('/organizer/pricing'),
  myParties: () => http.get<Party[]>('/organizer/parties'),
  createParty: (body: Record<string, any>) => http.post<Party>('/organizer/parties', body),
  updateParty: (id: number, body: Record<string, any>) => http.put<Party>(`/organizer/parties/${id}`, body),
  setOffline: (id: number, count: number) => http.put<Party>(`/organizer/parties/${id}/offline`, { count }),
  organizerParty: (id: number) => http.get<Party>(`/organizer/parties/${id}`),
  organizerPartyQuietly: (id: number) => request<Party>('GET', `/organizer/parties/${id}`, undefined, { silent: true }),
  confirmParty: (id: number) => http.post<Party>(`/organizer/parties/${id}/confirm`),
  cancelParty: (id: number) => http.post<Party>(`/organizer/parties/${id}/cancel`),
  lookupPickup: (id: number, code: string) => http.post<{ orderNo: string; nickname: string; arriveAt: string | null }>(`/organizer/parties/${id}/pickup/lookup`, { code }),
  verifyPickup: (id: number, orderNo: string, code: string) => http.post(`/organizer/parties/${id}/pickup/verify`, { orderNo, code }),
  earnings: () => http.get<Earnings>('/organizer/earnings'),
};
