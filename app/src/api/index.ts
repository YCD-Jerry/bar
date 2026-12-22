import { http } from './request';
import type { Bar, Order, Party, User } from './types';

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

  createOrder: (partyId: number) => http.post<Order>('/orders', { partyId }),
  myOrders: () => http.get<Order[]>('/orders'),
  order: (no: string) => http.get<Order>(`/orders/${no}`),
  prepay: (no: string, channel: 'jsapi' | 'app' | 'h5') => http.post<{ provider: string; params: any }>(`/orders/${no}/pay`, { channel }),
  mockPay: (no: string) => http.post<Order>(`/payments/mock/confirm/${no}`),
  cancelOrder: (no: string) => http.post<Order>(`/orders/${no}/cancel`),
  afterSale: (body: { orderNo: string; category: string; content: string }) => http.post('/after-sales', body),

  // 小游戏
  submitScore: (gameKey: string, score: number) => http.post('/games/scores', { gameKey, score }),
  leaderboard: (gameKey: string) => http.get<Array<{ userId: number; best: number; nickname: string }>>(`/games/${gameKey}/leaderboard`),

  // B 端
  applyOrganizer: (body: { barId: number; realName: string; wechatId?: string }) => http.post('/organizer/apply', body),
  pricing: () => http.get<{ quote: number; quoteMax: number; serviceFee: number }>('/organizer/pricing'),
  myParties: () => http.get<Party[]>('/organizer/parties'),
  createParty: (body: Record<string, any>) => http.post<Party>('/organizer/parties', body),
  organizerParty: (id: number) => http.get<Party>(`/organizer/parties/${id}`),
  confirmParty: (id: number) => http.post<Party>(`/organizer/parties/${id}/confirm`),
  cancelParty: (id: number) => http.post<Party>(`/organizer/parties/${id}/cancel`),
  earnings: () => http.get<{ pending: number; available: number; withdrawn: number }>('/organizer/earnings'),
};
