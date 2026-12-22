import { Order } from '../entities/order.entity';
import { Party } from '../entities/party.entity';

/** 返回给 C 端的数据：报价和服务费公开，去掉卡座成本、结算分账和退款内部信息 */
export function publicParty(p: Party) {
  const { tableCost: _c, organizerPrice: quote, version: _v, ...rest } = p;
  return { ...rest, quote, serviceFee: p.userPrice - quote };
}

export function publicOrder(o: Order) {
  const { organizerAmount: _oa, platformAmount: _pa, refundAccepted: _ra, refundAttempts: _rt, refundNextAt: _rn, refundError: _re, party, user: _u, ...rest } = o;
  return party ? { ...rest, party: publicParty(party) } : rest;
}
