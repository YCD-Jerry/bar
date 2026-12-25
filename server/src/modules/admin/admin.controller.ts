import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, Query, Req, UseInterceptors } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { In, Like, Repository } from 'typeorm';
import { RequirePerm } from '../../common/auth.decorators';
import { AuditInterceptor } from '../../common/audit.interceptor';
import { BizException } from '../../common/biz.exception';
import { AfterSaleStatus, OrderStatus, OrganizerStatus, PartyStatus, UserRole } from '../../common/enums';
import { AdminRole, Perm, ROLE_LABEL, ROLE_PERMS } from '../../common/permissions';
import { AdminAuditLog, AfterSale, AnalyticsEvent, Order, Organizer, Party, User } from '../../entities';
import { BarsService } from '../bars/bars.service';
import { CreateBarDto } from '../bars/bars.dto';
import { OrdersService } from '../orders/orders.service';
import { PartiesService } from '../parties/parties.service';

class PageDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) pageSize?: number;
  @IsOptional() @IsString() keyword?: string;
  @IsOptional() @IsString() status?: string;
}
const paging = (q: PageDto) => {
  const take = Math.min(q.pageSize ?? 20, 100);
  return { take, skip: ((q.page ?? 1) - 1) * take };
};

class ReviewOrganizerDto {
  @IsBoolean() approve!: boolean;
}
class ResolveAfterSaleDto {
  @IsIn([AfterSaleStatus.RESOLVED, AfterSaleStatus.REJECTED]) status!: AfterSaleStatus;
  @IsString() resolution!: string;
  /** 是否给用户全额退款（需要 orders:refund 权限） */
  @IsOptional() @IsBoolean() refund?: boolean;
}
class BanDto {
  @IsBoolean() banned!: boolean;
}
class SetAdminDto {
  /** 传 null 表示撤销管理员 */
  @IsOptional() @IsIn([...Object.values(AdminRole), null]) adminRole!: AdminRole | null;
}
class RefundDto {
  @IsString() reason!: string;
}

/** 平台运营后台接口。每个接口按权限点控制，写操作自动记录操作日志。 */
@ApiTags('运营后台')
@UseInterceptors(AuditInterceptor)
@Controller('admin')
export class AdminController {
  constructor(
    private readonly bars: BarsService,
    private readonly orders: OrdersService,
    private readonly parties: PartiesService,
    @InjectRepository(Organizer) private readonly organizers: Repository<Organizer>,
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(AfterSale) private readonly afterSales: Repository<AfterSale>,
    @InjectRepository(Order) private readonly orderRepo: Repository<Order>,
    @InjectRepository(Party) private readonly partyRepo: Repository<Party>,
    @InjectRepository(AnalyticsEvent) private readonly events: Repository<AnalyticsEvent>,
    @InjectRepository(AdminAuditLog) private readonly audit: Repository<AdminAuditLog>,
  ) {}

  // ---------- 当前管理员 ----------

  /** 后台登录后调用：返回角色和权限点，前端据此显示菜单 */
  @RequirePerm()
  @Get('me')
  me(@Req() req: { admin: User }) {
    const role = req.admin.adminRole!;
    return { id: req.admin.id, nickname: req.admin.nickname, phone: req.admin.phone, adminRole: role, roleLabel: ROLE_LABEL[role], perms: ROLE_PERMS[role] ?? [] };
  }

  @RequirePerm()
  @Get('roles')
  roles() {
    return Object.values(AdminRole).map((r) => ({ role: r, label: ROLE_LABEL[r], perms: ROLE_PERMS[r] }));
  }

  // ---------- 用户 ----------

  @RequirePerm(Perm.USERS_VIEW)
  @Get('users')
  async listUsers(@Query() q: PageDto) {
    const kw = q.keyword?.trim();
    const where = kw ? [{ phone: Like(`%${kw}%`) }, { nickname: Like(`%${kw}%`) }] : {};
    const [list, total] = await this.users.findAndCount({ where, order: { id: 'DESC' }, ...paging(q) });
    return { list, total };
  }

  /** 用户详情：资料 + 订单 + 最近使用记录 + 使用次数 */
  @RequirePerm(Perm.USERS_VIEW)
  @Get('users/:id')
  async userDetail(@Param('id', ParseIntPipe) id: number) {
    const user = await this.users.findOneByOrFail({ id });
    const [orders, recentEvents, usageCount, organizer] = await Promise.all([
      this.orderRepo.find({ where: { userId: id }, relations: { party: true }, order: { id: 'DESC' }, take: 50 }),
      this.events.find({ where: { userId: id }, order: { id: 'DESC' }, take: 50 }),
      this.events.count({ where: { userId: id } }),
      this.organizers.findOne({ where: { userId: id }, relations: { bar: true } }),
    ]);
    const spent = orders.filter((o) => [OrderStatus.PAID, OrderStatus.COMPLETED].includes(o.status)).reduce((s, o) => s + o.amount, 0);
    return { user, organizer, orders, recentEvents, usageCount, spent };
  }

  @RequirePerm(Perm.USERS_MANAGE)
  @Put('users/:id/ban')
  async ban(@Param('id', ParseIntPipe) id: number, @Body() dto: BanDto) {
    await this.users.update(id, { banned: dto.banned });
    return this.users.findOneByOrFail({ id });
  }

  // ---------- 管理员与权限 ----------

  @RequirePerm(Perm.ADMINS_MANAGE)
  @Get('admins')
  admins() {
    return this.users.find({ where: { role: UserRole.ADMIN }, order: { id: 'ASC' } });
  }

  /** 任命 / 修改 / 撤销管理员（按用户 ID；被任命者需先用手机号登录过一次） */
  @RequirePerm(Perm.ADMINS_MANAGE)
  @Put('admins/:userId')
  async setAdmin(@Req() req: { admin: User }, @Param('userId', ParseIntPipe) userId: number, @Body() dto: SetAdminDto) {
    if (userId === req.admin.id) throw new BizException(40010, '不能修改自己的管理员角色');
    const user = await this.users.findOneByOrFail({ id: userId });
    if (dto.adminRole) {
      user.role = UserRole.ADMIN;
      user.adminRole = dto.adminRole;
    } else {
      const org = await this.organizers.findOneBy({ userId, status: OrganizerStatus.APPROVED });
      user.role = org ? UserRole.ORGANIZER : UserRole.USER;
      user.adminRole = null;
    }
    return this.users.save(user);
  }

  @RequirePerm(Perm.AUDIT_VIEW)
  @Get('audit-logs')
  async auditLogs(@Query() q: PageDto) {
    const [list, total] = await this.audit.findAndCount({ order: { id: 'DESC' }, ...paging(q) });
    const admins = await this.users.findBy({ id: In([...new Set(list.map((l) => l.adminId)), 0]) });
    const name = new Map(admins.map((a) => [a.id, a.nickname || a.phone]));
    return { list: list.map((l) => ({ ...l, adminName: name.get(l.adminId) ?? `#${l.adminId}` })), total };
  }

  // ---------- 酒吧 ----------

  @RequirePerm(Perm.BARS_MANAGE)
  @Get('bars')
  allBars() {
    return this.bars.all();
  }

  @RequirePerm(Perm.BARS_MANAGE)
  @Post('bars')
  createBar(@Body() dto: CreateBarDto) {
    return this.bars.create(dto);
  }

  @RequirePerm(Perm.BARS_MANAGE)
  @Put('bars/:id')
  updateBar(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateBarDto) {
    return this.bars.update(id, dto);
  }

  // ---------- 组局人 ----------

  @RequirePerm(Perm.ORGANIZERS_REVIEW)
  @Get('organizers')
  listOrganizers(@Query('status') status?: OrganizerStatus) {
    return this.organizers.find({ where: status ? { status } : {}, relations: { user: true, bar: true }, order: { id: 'DESC' } });
  }

  @RequirePerm(Perm.ORGANIZERS_REVIEW)
  @Put('organizers/:id')
  async review(@Param('id', ParseIntPipe) id: number, @Body() dto: ReviewOrganizerDto) {
    const org = await this.organizers.findOneByOrFail({ id });
    org.status = dto.approve ? OrganizerStatus.APPROVED : OrganizerStatus.REJECTED;
    await this.organizers.save(org);
    const user = await this.users.findOneByOrFail({ id: org.userId });
    if (user.role !== UserRole.ADMIN) await this.users.update(org.userId, { role: dto.approve ? UserRole.ORGANIZER : UserRole.USER });
    return org;
  }

  // ---------- 局 ----------

  @RequirePerm(Perm.PARTIES_MANAGE)
  @Get('parties')
  async listParties(@Query() q: PageDto) {
    const [list, total] = await this.partyRepo.findAndCount({
      where: q.status ? { status: q.status as PartyStatus } : {},
      relations: { bar: true, organizer: true },
      order: { id: 'DESC' },
      ...paging(q),
    });
    return { list, total };
  }

  /** 强制取消（如酒吧临时闭店、违规），全员退款 */
  @RequirePerm(Perm.PARTIES_MANAGE, Perm.ORDERS_REFUND)
  @Post('parties/:id/cancel')
  async cancelParty(@Param('id', ParseIntPipe) id: number) {
    return this.parties.cancel(await this.partyRepo.findOneByOrFail({ id }), '平台取消');
  }

  // ---------- 订单 ----------

  @RequirePerm(Perm.ORDERS_VIEW)
  @Get('orders')
  async listOrders(@Query() q: PageDto) {
    const where: Record<string, unknown> = {};
    if (q.status) where.status = q.status;
    if (q.keyword) where.orderNo = Like(`%${q.keyword.trim()}%`);
    const [list, total] = await this.orderRepo.findAndCount({ where, relations: { user: true, party: true }, order: { id: 'DESC' }, ...paging(q) });
    return { list, total };
  }

  @RequirePerm(Perm.ORDERS_REFUND)
  @Post('orders/:orderNo/refund')
  async refund(@Param('orderNo') orderNo: string, @Body() dto: RefundDto) {
    const order = await this.orderRepo.findOneByOrFail({ orderNo });
    const res = await this.orders.refundOne(order, `平台退款：${dto.reason}`, false);
    if (!res) throw new BizException(40011, '该订单当前状态不可退款');
    return res;
  }

  /** 立即重试一笔卡住的退款（平时由定时任务自动重试） */
  @RequirePerm(Perm.ORDERS_REFUND)
  @Post('orders/:orderNo/refund/retry')
  async retryRefund(@Param('orderNo') orderNo: string) {
    const order = await this.orderRepo.findOneByOrFail({ orderNo });
    if (order.status !== OrderStatus.REFUNDING) throw new BizException(40012, '该订单不在退款中');
    await this.orders.processRefund(order.id);
    return this.orderRepo.findOneByOrFail({ id: order.id });
  }

  // ---------- 售后 ----------

  @RequirePerm(Perm.AFTER_SALES_HANDLE)
  @Get('after-sales')
  async listAfterSales(@Query('status') status?: AfterSaleStatus) {
    const list = await this.afterSales.find({ where: status ? { status } : {}, order: { id: 'DESC' } });
    // 带上订单、客人、局和局头，客服不用再去别的页面拼线索
    const orders = await this.orderRepo.find({ where: { id: In([...new Set(list.map((t) => t.orderId)), 0]) }, relations: { user: true, party: { bar: true, organizer: { user: true } } } });
    const byId = new Map(orders.map((o) => [o.id, o]));
    return list.map((t) => ({ ...t, order: byId.get(t.orderId) ?? null }));
  }

  @RequirePerm(Perm.AFTER_SALES_HANDLE)
  @Put('after-sales/:id')
  async resolve(@Req() req: { admin: User }, @Param('id', ParseIntPipe) id: number, @Body() dto: ResolveAfterSaleDto) {
    const t = await this.afterSales.findOneByOrFail({ id });
    if (dto.refund) {
      const role = req.admin.adminRole;
      if (!role || !ROLE_PERMS[role].includes(Perm.ORDERS_REFUND)) throw new BizException(40302, '退款需要财务或超级管理员权限', 403);
      const order = await this.orderRepo.findOneByOrFail({ id: t.orderId });
      await this.orders.refundOne(order, `售后退款：${dto.resolution}`, false);
    }
    t.status = dto.status;
    t.resolution = dto.resolution;
    return this.afterSales.save(t);
  }
}
