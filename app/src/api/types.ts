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
  paidCount: number;
  seatsLeft?: number;
  startAt: string;
  deadlineAt: string;
  status: PartyStatus;
  description: string | null;
  // 仅组局人端
  tableCost?: number;
  organizerPrice?: number;
  earned?: number;
  breakEven?: number | null;
  members?: Array<{ nickname?: string; avatar?: string; gender?: number; orderNo?: string; status?: OrderStatus; phone?: string }>;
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
}

export interface User {
  id: number;
  nickname: string;
  avatar: string;
  phone: string | null;
  role: 'user' | 'organizer' | 'admin';
  organizer?: { id: number; status: string; barId: number; bar?: Bar } | null;
}
