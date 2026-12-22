import { OrderStatus } from './enums';
import { Order } from '../entities/order.entity';
import { Party } from '../entities/party.entity';

/** 返回给 C 端的数据：报价和服务费公开，去掉联系方式、卡座成本、结算分账和退款内部信息 */
export function publicParty(p: Party) {
  const { tableCost: _c, organizerPrice: quote, contactPhone: _cp, contactWechat: _cw, version: _v, ...rest } = p;
  return { ...rest, quote, serviceFee: p.userPrice - quote };
}

/** 组局人的联系方式只给已付款订单的本人；待支付、退款中、已取消的都看不到 */
export function orderContact(o: Order) {
  if (!o.party || ![OrderStatus.PAID, OrderStatus.COMPLETED].includes(o.status)) return null;
  return { phone: o.party.contactPhone, wechat: o.party.contactWechat };
}

export function publicOrder(o: Order) {
  const { organizerAmount: _oa, platformAmount: _pa, refundAccepted: _ra, refundAttempts: _rt, refundNextAt: _rn, refundError: _re, verifiedBy: _vb, party, user: _u, ...rest } = o;
  return party ? { ...rest, party: publicParty(party) } : rest;
}
