import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { In, LessThan, MoreThan, Repository } from 'typeorm';
import { Order, Organizer, Party, User } from '../../entities';
import { OrderStatus, OrganizerStatus, PartyStatus, UserRole } from '../../common/enums';
import { publicParty } from '../../common/public-view';
import { BizException, ErrorCode } from '../../common/biz.exception';
import { OrdersService } from '../orders/orders.service';
import { PickupService } from '../orders/pickup.service';
import { LedgerService } from '../settlements/ledger.service';
import { ApplyOrganizerDto, CreatePartyDto, ListPartiesDto } from './parties.dto';

const PAGE = 20;

/** 待接名单的顺序：到了没人接的最前（先到先接），再按约好的时间，已接到的放最后 */
const byPickup = (a: Order, b: Order) => {
  const rank = (o: Order) => (o.verifiedAt ? 2 : o.arrivedAt ? 0 : 1);
  const time = (o: Order) => (o.verifiedAt ?? o.arrivedAt ?? o.arriveAt)?.getTime() ?? 0;
  return rank(a) - rank(b) || time(a) - time(b) || a.id - b.id;
};

@Injectable()
export class PartiesService {
  constructor(
    @InjectRepository(Party) private readonly parties: Repository<Party>,
    @InjectRepository(Organizer) private readonly organizers: Repository<Organizer>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly orders: OrdersService,
    private readonly pickup: PickupService,
    private readonly ledger: LedgerService,
    private readonly config: ConfigService,
  ) {}

  /** C 端：首页局列表 */
  async list(q: ListPartiesDto) {
    const qb = this.parties
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.bar', 'bar')
      .where('p.status IN (:...st)', { st: [PartyStatus.OPEN, PartyStatus.FULL, PartyStatus.CONFIRMED] })
      .andWhere('p.startAt > :now', { now: new Date() })
      .orderBy('p.startAt', 'ASC')
      .skip(((q.page ?? 1) - 1) * PAGE)
      .take(PAGE);
    if (q.barId) qb.andWhere('p.barId = :barId', { barId: q.barId });
    if (q.district) qb.andWhere('bar.district = :d', { d: q.district });
    if (q.date) {
      const from = new Date(`${q.date}T00:00:00+08:00`);
      qb.andWhere('p.startAt >= :from AND p.startAt < :to', { from, to: new Date(from.getTime() + 86_400_000) });
    }
    const list = await qb.getMany();
    return list.map((p) => this.toPublic(p));
  }

  async detail(id: number) {
    const p = await this.parties.findOne({ where: { id }, relations: { bar: true, organizer: true } });
    if (!p) throw new BizException(ErrorCode.PARTY_NOT_FOUND, '局不存在', 404);
    const members = await this.orders.byParty(id, [OrderStatus.PAID]);
    return {
      ...this.toPublic(p),
      organizer: p.organizer ? { id: p.organizer.id, name: p.organizer.realName.slice(0, 1) + '营销' } : null,
      members: members.map((o) => ({ nickname: o.user?.nickname, avatar: o.user?.avatar, gender: o.user?.gender })),
    };
  }

  /** C 端能看到报价和服务费，看不到卡座成本 */
  private toPublic(p: Party) {
    return { ...publicParty(p), seatsLeft: p.maxPeople - p.joinedCount };
  }

  // ---------------- B 端（组局人） ----------------

  async apply(userId: number, dto: ApplyOrganizerDto) {
    const exist = await this.organizers.findOneBy({ userId });
    if (exist) return exist;
    const auto = this.config.get<boolean>('autoApproveOrganizer');
    const org = await this.organizers.save({ userId, barId: dto.barId, realName: dto.realName, wechatId: dto.wechatId ?? '', status: auto ? OrganizerStatus.APPROVED : OrganizerStatus.PENDING });
    if (auto) await this.users.update(userId, { role: UserRole.ORGANIZER });
    return org;
  }

  async approvedOrganizer(userId: number) {
    const org = await this.organizers.findOneBy({ userId });
    if (!org || org.status !== OrganizerStatus.APPROVED) throw new BizException(ErrorCode.ORGANIZER_NOT_APPROVED, '组局人资质未通过审核', 403);
    return org;
  }

  /** 发局页用：默认报价、报价上限、平台每人加收的服务费（分） */
  pricing() {
    return {
      quote: this.config.get<number>('pricing.quoteDefault')!,
      quoteMax: this.config.get<number>('pricing.quoteMax')!,
      serviceFee: this.config.get<number>('pricing.serviceFee')!,
    };
  }

  async create(userId: number, dto: CreatePartyDto) {
    const org = await this.approvedOrganizer(userId);
    if (dto.minPeople > dto.maxPeople) throw new BadRequestException('最低人数不能大于最多人数');
    if (dto.startAt.getTime() < Date.now()) throw new BadRequestException('开场时间必须在未来');
    const deadlineAt = dto.deadlineAt ?? new Date(dto.startAt.getTime() - 2 * 3600_000);
    if (deadlineAt > dto.startAt) throw new BadRequestException('截止时间不能晚于开场');
    const contactPhone = dto.contactPhone?.trim() ?? '';
    const contactWechat = dto.contactWechat?.trim() ?? '';
    if (!contactPhone && !contactWechat) throw new BadRequestException('电话和微信至少留一个，付了款的客人才看得到');
    const slots = [...new Set(dto.slots.map((s) => s.getTime()))].sort((a, b) => a - b);
    // 局在开场 12 小时后自动结束，到店时间要留出余地
    if (slots[0] < deadlineAt.getTime() || slots[slots.length - 1] > dto.startAt.getTime() + 8 * 3600_000) throw new BadRequestException('到店时间要在截止报名之后、开场后 8 小时以内');
    // 组局人定报价，平台加服务费。两项都存在局上，以后调服务费不影响已发的局
    const { quote: asked, ...rest } = dto;
    const { quote: standard, serviceFee, quoteMax } = this.pricing();
    const quote = asked ?? standard;
    if (quote > quoteMax) throw new BadRequestException('报价太高了，检查一下是不是多打了一个 0');
    return this.parties.save(
      this.parties.create({
        ...rest,
        slots: slots.map((s) => new Date(s).toISOString()),
        meetPoint: dto.meetPoint.trim(),
        contactPhone,
        contactWechat,
        deadlineAt,
        organizerId: org.id,
        barId: org.barId,
        tableType: dto.tableType ?? '卡座',
        tableCost: dto.tableCost ?? 0,
        userPrice: quote + serviceFee,
        organizerPrice: quote,
        status: PartyStatus.OPEN,
      }),
    );
  }

  async mine(userId: number) {
    const org = await this.approvedOrganizer(userId);
    const list = await this.parties.find({ where: { organizerId: org.id }, relations: { bar: true }, order: { startAt: 'DESC' }, take: 100 });
    return list.map((p) => this.withProgress(p));
  }

  /** 回本进度：已收 / 卡座成本 */
  private withProgress(p: Party) {
    const fee = this.config.get<number>('pricing.organizerFeePerHead') ?? 0;
    const earned = p.paidCount * Math.max(p.organizerPrice - fee, 0);
    return { ...p, earned, breakEven: p.tableCost ? Math.min(earned / p.tableCost, 9.99) : null };
  }

  async organizerDetail(userId: number, id: number) {
    const org = await this.approvedOrganizer(userId);
    const p = await this.parties.findOne({ where: { id, organizerId: org.id }, relations: { bar: true } });
    if (!p) throw new NotFoundException('局不存在');
    const orders = await this.orders.byParty(id);
    return {
      ...this.withProgress(p),
      members: orders.sort(byPickup).map((o) => ({ arriveAt: o.arriveAt, arrivedAt: o.arrivedAt, verifiedAt: o.verifiedAt, orderNo: o.orderNo, status: o.status, nickname: o.user?.nickname, phone: o.user?.phone?.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2'), gender: o.user?.gender })),
    };
  }

  async lookupPickup(userId: number, id: number, code: string) {
    return this.pickup.lookup(await this.ownParty(userId, id), code);
  }

  async verifyPickup(userId: number, id: number, orderNo: string, code: string) {
    return this.pickup.verify(await this.ownParty(userId, id), orderNo, code, userId);
  }

  private async ownParty(userId: number, id: number) {
    const org = await this.approvedOrganizer(userId);
    const p = await this.parties.findOneBy({ id, organizerId: org.id });
    if (!p) throw new NotFoundException('局不存在');
    return p;
  }

  /** 组局人手动确认成局（已付款 ≥ 最低人数） */
  async confirm(userId: number, id: number) {
    const p = await this.ownParty(userId, id);
    if (![PartyStatus.OPEN, PartyStatus.FULL].includes(p.status)) throw new BadRequestException('当前状态不可确认');
    if (p.paidCount < p.minPeople) throw new BadRequestException(`已付款 ${p.paidCount} 人，未达最低 ${p.minPeople} 人`);
    await this.parties.update({ id, status: p.status }, { status: PartyStatus.CONFIRMED });
    return this.parties.findOneByOrFail({ id });
  }

  async cancelByOrganizer(userId: number, id: number) {
    const p = await this.ownParty(userId, id);
    return this.cancel(p, '组局人取消');
  }

  /** 取消局：待支付关闭，已支付全额原路退款 */
  async cancel(p: Party, reason: string) {
    if ([PartyStatus.CANCELLED, PartyStatus.FINISHED].includes(p.status)) return p;
    await this.parties.update(p.id, { status: PartyStatus.CANCELLED });
    for (const o of await this.orders.byParty(p.id)) {
      // 释放失败说明用户刚好在这一刻付了款，改走退款
      const released = o.status === OrderStatus.PENDING && (await this.orders.releaseSeat(o, OrderStatus.CANCELLED, reason));
      if (!released) await this.orders.refundOne(o, reason, false);
    }
    return this.parties.findOneByOrFail({ id: p.id });
  }

  earnings(userId: number) {
    return this.approvedOrganizer(userId).then((org) => this.ledger.summary(org.id));
  }

  // ---------------- 定时任务调用 ----------------

  /** 到截止时间：够人 → 成局；不够 → 取消退款 */
  async settleDeadlines() {
    const due = await this.parties.find({ where: { status: In([PartyStatus.OPEN, PartyStatus.FULL]), deadlineAt: LessThan(new Date()) }, take: 100 });
    for (const p of due) {
      if (p.paidCount >= p.minPeople) await this.parties.update({ id: p.id, status: p.status }, { status: PartyStatus.CONFIRMED });
      else await this.cancel(p, '未达最低成局人数，自动退款');
    }
    return due.length;
  }

  /** 开场 12 小时后视为结束：订单完成，营销收入解冻 */
  async finishPast() {
    const due = await this.parties.find({ where: { status: PartyStatus.CONFIRMED, startAt: LessThan(new Date(Date.now() - 12 * 3600_000)) }, take: 100 });
    for (const p of due) {
      await this.parties.manager.transaction(async (em) => {
        await em.update(Party, p.id, { status: PartyStatus.FINISHED });
        await this.ledger.release(em, p.id);
        await this.orders.completeParty(em, p.id);
      });
    }
    return due.length;
  }

  upcoming() {
    return this.parties.count({ where: { status: PartyStatus.OPEN, startAt: MoreThan(new Date()) } });
  }
}
