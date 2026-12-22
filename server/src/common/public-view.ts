import { Order } from '../entities/order.entity';
import { Party } from '../entities/party.entity';

/** 返回给 C 端的数据：去掉卡座成本、营销到手价、平台分成和退款内部信息 */
export function publicParty(p: Party) {
  const { tableCost: _c, organizerPrice: _o, version: _v, ...rest } = p;
  return rest;
}

export function publicOrder(o: Order) {
  const { organizerAmount: _oa, platformAmount: _pa, refundAccepted: _ra, refundAttempts: _rt, refundNextAt: _rn, refundError: _re, party, user: _u, ...rest } = o;
  return party ? { ...rest, party: publicParty(party) } : rest;
}
