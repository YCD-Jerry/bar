import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { LedgerEntry, Order, Party } from '../../entities';
import { LedgerStatus, LedgerType, PartyStatus } from '../../common/enums';

/**
 * 营销收入账本。
 * 用户付款 → income(pending)；退款 → reversal(pending)；活动结束 → 该局全部 pending 转 available。
 * 提现（企业付款到零钱 / 分账）留待取得商户号后实现。
 */
@Injectable()
export class LedgerService {
  constructor(@InjectRepository(LedgerEntry) private readonly ledger: Repository<LedgerEntry>) {}

  income(em: EntityManager, order: Order, party: Party) {
    return em.save(LedgerEntry, { organizerId: party.organizerId, orderId: order.id, partyId: party.id, amount: order.organizerAmount, type: LedgerType.INCOME });
  }

  reversal(em: EntityManager, order: Order, party: Party) {
    return em.save(LedgerEntry, { organizerId: party.organizerId, orderId: order.id, partyId: party.id, amount: -order.organizerAmount, type: LedgerType.REVERSAL,
      // 活动已结束时收入已解冻，冲回也要从可提现余额里扣，否则营销能多提这笔钱
      status: party.status === PartyStatus.FINISHED ? LedgerStatus.AVAILABLE : LedgerStatus.PENDING });
  }

  release(em: EntityManager, partyId: number) {
    return em.update(LedgerEntry, { partyId, status: LedgerStatus.PENDING }, { status: LedgerStatus.AVAILABLE });
  }

  async summary(organizerId: number) {
    const rows = await this.ledger
      .createQueryBuilder('l')
      .select('l.status', 'status')
      .addSelect('SUM(l.amount)', 'total')
      .where('l.organizerId = :organizerId', { organizerId })
      .groupBy('l.status')
      .getRawMany<{ status: LedgerStatus; total: string }>();
    const get = (s: LedgerStatus) => Number(rows.find((r) => r.status === s)?.total ?? 0);
    const recent = await this.ledger.find({ where: { organizerId }, order: { id: 'DESC' }, take: 50 });
    return { pending: get(LedgerStatus.PENDING), available: get(LedgerStatus.AVAILABLE), withdrawn: get(LedgerStatus.WITHDRAWN), recent };
  }
}
