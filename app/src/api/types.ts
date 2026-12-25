export type PartyStatus = 'open' | 'full' | 'confirmed' | 'cancelled' | 'finished';
export type OrderStatus = 'pending' | 'paid' | 'cancelled' | 'refunding' | 'refunded' | 'completed';

export interface Bar {
  id: number;
  name: string;
  district: string;
  address: string;
  lat: number;
  lng: number;
  coverUrl: string;
  tags: string[] | null;
  avgPrice: number;
  openHours: string;
  description: string | null;
  partnered: boolean;
  openParties?: number;
}

export interface Party {
  id: number;
  barId: number;
  bar?: Bar;
  title: string;
  tableType: string;
  /** 客人付的总价 = quote + serviceFee（分） */
  userPrice: number;
  quote?: number;
  serviceFee?: number;
  minPeople: number;
  maxPeople: number;
  joinedCount: number;
  /** 组局人线下约好的人，只占座 */
  offlineCount?: number;
  paidCount: number;
  seatsLeft?: number;
  startAt: string;
  deadlineAt: string;
  status: PartyStatus;
  description: string | null;
  /** 可选到店时间；早先发的局没有，按开场时间算 */
  slots?: string[] | null;
  meetPoint?: string;
  // 仅组局人端
  contactPhone?: string;
  contactWechat?: string;
  tableCost?: number;
  organizerPrice?: number;
  earned?: number;
  breakEven?: number | null;
  members?: Array<{ nickname?: string; avatar?: string; gender?: number; orderNo?: string; status?: OrderStatus; phone?: string; arriveAt?: string | null; arrivedAt?: string | null; verifiedAt?: string | null }>;
}

/** 组局人收入：汇总，加上每一桌挣了多少（分） */
export interface Earnings {
  pending: number;
  available: number;
  withdrawn: number;
  parties: Array<{ partyId: number; title: string; status: PartyStatus; income: number; refunded: number; net: number }>;
}

export interface Order {
  id: number;
  orderNo: string;
  partyId: number;
  party?: Party;
  amount: number;
  status: OrderStatus;
  payExpireAt: string;
  paidAt: string | null;
  refundReason: string | null;
  arriveAt?: string | null;
  /** 点「我到了」的时间 */
  arrivedAt?: string | null;
  /** 组局人确认接到的时间 */
  verifiedAt?: string | null;
  // 以下只有订单详情返回
  contact?: { phone: string; wechat: string } | null;
  arriveOpensAt?: string;
}

export interface User {
  id: number;
  nickname: string;
  avatar: string;
  phone: string | null;
  role: 'user' | 'organizer' | 'admin';
  organizer?: { id: number; status: string; barId: number; bar?: Bar } | null;
}
