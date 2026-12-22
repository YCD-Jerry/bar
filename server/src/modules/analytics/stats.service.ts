import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { OrderStatus, PartyStatus, AfterSaleStatus, OrganizerStatus } from '../../common/enums';

export interface Range {
  from: Date;
  to: Date;
}

const PAID = [OrderStatus.PAID, OrderStatus.COMPLETED];
/** 返回 'YYYY-MM-DD' 文本。不能直接用 DATE()：MySQL 驱动会转成 Date 对象，再换算时区会差一天 */
const DAY = (col: string) => `CAST(DATE(${col}) AS CHAR)`;
const num = (v: unknown) => Number(v ?? 0);

/**
 * 后台数据统计。直接查业务表 + 埋点表，起步阶段足够；
 * 数据量上来后把 daily() 的结果每天凌晨落到汇总表即可。
 * 注：DATE() 在 MySQL（连接时区 +08:00）下按上海时间分天。
 */
@Injectable()
export class StatsService {
  constructor(@InjectDataSource() private readonly ds: DataSource) {}

  /** 让 Date 参数按当前数据库驱动的存储格式绑定（MySQL / SQLite 都能用） */
  private q(sql: string, params: unknown[]): Promise<any[]> {
    const prep = params.map((v) => (v instanceof Date ? this.ds.driver.preparePersistentValue(v, { type: 'datetime' } as any) : v));
    return this.ds.query(sql, prep);
  }

  private one(sql: string, params: unknown[]) {
    return this.q(sql, params).then((r: any[]) => r[0] ?? {});
  }

  /** 顶部指标卡 */
  async overview({ from, to }: Range) {
    const r = [from, to];
    const [users, usage, orders, refunds, parties, pending] = await Promise.all([
      this.one(`SELECT COUNT(*) AS newUsers, (SELECT COUNT(*) FROM users) AS totalUsers FROM users WHERE createdAt >= ? AND createdAt < ?`, r),
      this.one(
        `SELECT COUNT(DISTINCT deviceId) AS activeDevices, COUNT(DISTINCT userId) AS activeUsers,
                SUM(CASE WHEN event = 'app_launch' THEN 1 ELSE 0 END) AS launches,
                SUM(CASE WHEN event = 'page_view' THEN 1 ELSE 0 END) AS pageViews
         FROM analytics_events WHERE createdAt >= ? AND createdAt < ?`, r),
      this.one(
        `SELECT COUNT(*) AS paidOrders, COUNT(DISTINCT userId) AS payingUsers, COALESCE(SUM(amount),0) AS gmv,
                COALESCE(SUM(platformAmount),0) AS platformRevenue, COALESCE(SUM(organizerAmount),0) AS organizerPayout
         FROM orders WHERE paidAt >= ? AND paidAt < ? AND status IN ('${PAID.join("','")}')`, r),
      this.one(`SELECT COUNT(*) AS refundOrders, COALESCE(SUM(amount),0) AS refundAmount FROM orders WHERE status = '${OrderStatus.REFUNDED}' AND updatedAt >= ? AND updatedAt < ?`, r),
      this.one(
        `SELECT COUNT(*) AS partiesCreated,
                SUM(CASE WHEN status IN ('${PartyStatus.CONFIRMED}','${PartyStatus.FINISHED}') THEN 1 ELSE 0 END) AS partiesSucceeded,
                SUM(CASE WHEN status = '${PartyStatus.CANCELLED}' THEN 1 ELSE 0 END) AS partiesCancelled
         FROM parties WHERE createdAt >= ? AND createdAt < ?`, r),
      this.one(
        `SELECT (SELECT COUNT(*) FROM organizers WHERE status = '${OrganizerStatus.PENDING}') AS pendingOrganizers,
                (SELECT COUNT(*) FROM after_sales WHERE status = '${AfterSaleStatus.OPEN}') AS openAfterSales`, []),
    ]);
    const created = num(parties.partiesCreated);
    return {
      newUsers: num(users.newUsers),
      totalUsers: num(users.totalUsers),
      activeDevices: num(usage.activeDevices),
      activeUsers: num(usage.activeUsers),
      launches: num(usage.launches),
      pageViews: num(usage.pageViews),
      paidOrders: num(orders.paidOrders),
      payingUsers: num(orders.payingUsers),
      gmv: num(orders.gmv),
      platformRevenue: num(orders.platformRevenue),
      organizerPayout: num(orders.organizerPayout),
      refundOrders: num(refunds.refundOrders),
      refundAmount: num(refunds.refundAmount),
      partiesCreated: created,
      partiesSucceeded: num(parties.partiesSucceeded),
      partiesCancelled: num(parties.partiesCancelled),
      partySuccessRate: created ? num(parties.partiesSucceeded) / created : 0,
      pendingOrganizers: num(pending.pendingOrganizers),
      openAfterSales: num(pending.openAfterSales),
    };
  }

  /** 按天趋势：日活设备、启动次数、页面访问、新增用户、付款订单、交易额、平台收入 */
  async daily({ from, to }: Range) {
    const r = [from, to];
    const [usage, users, orders] = await Promise.all([
      this.q(
        `SELECT ${DAY('createdAt')} AS day, COUNT(DISTINCT deviceId) AS dau,
                SUM(CASE WHEN event = 'app_launch' THEN 1 ELSE 0 END) AS launches,
                SUM(CASE WHEN event = 'page_view' THEN 1 ELSE 0 END) AS pageViews
         FROM analytics_events WHERE createdAt >= ? AND createdAt < ? GROUP BY ${DAY('createdAt')}`, r),
      this.q(`SELECT ${DAY('createdAt')} AS day, COUNT(*) AS newUsers FROM users WHERE createdAt >= ? AND createdAt < ? GROUP BY ${DAY('createdAt')}`, r),
      this.q(
        `SELECT ${DAY('paidAt')} AS day, COUNT(*) AS paidOrders, SUM(amount) AS gmv, SUM(platformAmount) AS platformRevenue
         FROM orders WHERE paidAt >= ? AND paidAt < ? AND status IN ('${PAID.join("','")}') GROUP BY ${DAY('paidAt')}`, r),
    ]);
    const days = new Map<string, Record<string, number | string>>();
    const row = (k: string) => {
      if (!days.has(k)) days.set(k, { day: k, dau: 0, launches: 0, pageViews: 0, newUsers: 0, paidOrders: 0, gmv: 0, platformRevenue: 0 });
      return days.get(k)!;
    };
    for (const u of usage) Object.assign(row(u.day), { dau: num(u.dau), launches: num(u.launches), pageViews: num(u.pageViews) });
    for (const u of users) row(u.day).newUsers = num(u.newUsers);
    for (const o of orders) Object.assign(row(o.day), { paidOrders: num(o.paidOrders), gmv: num(o.gmv), platformRevenue: num(o.platformRevenue) });
    return [...days.values()].sort((a, b) => String(a.day).localeCompare(String(b.day)));
  }

  /** 页面访问排行：哪些功能用得最多（含酒鬼地图、小游戏） */
  async pages({ from, to }: Range) {
    const rows = await this.q(
      `SELECT page, COUNT(*) AS pv, COUNT(DISTINCT deviceId) AS uv FROM analytics_events
       WHERE event = 'page_view' AND createdAt >= ? AND createdAt < ? GROUP BY page ORDER BY pv DESC LIMIT 30`, [from, to]);
    return rows.map((r: any) => ({ page: r.page, pv: num(r.pv), uv: num(r.uv) }));
  }

  /** 自定义事件次数排行（玩游戏、分享、打开地图等） */
  async events({ from, to }: Range) {
    const rows = await this.q(
      `SELECT event, COUNT(*) AS cnt, COUNT(DISTINCT deviceId) AS devices FROM analytics_events
       WHERE createdAt >= ? AND createdAt < ? GROUP BY event ORDER BY cnt DESC LIMIT 50`, [from, to]);
    return rows.map((r: any) => ({ event: r.event, count: num(r.cnt), devices: num(r.devices) }));
  }

  /** 报名转化漏斗：打开应用 → 看局详情 → 下单 → 付款 */
  async funnel({ from, to }: Range) {
    const r = [from, to];
    const [visit, view, order, paid] = await Promise.all([
      this.one(`SELECT COUNT(DISTINCT deviceId) AS n FROM analytics_events WHERE createdAt >= ? AND createdAt < ?`, r),
      this.one(`SELECT COUNT(DISTINCT deviceId) AS n FROM analytics_events WHERE event = 'page_view' AND page = 'pages/party/detail' AND createdAt >= ? AND createdAt < ?`, r),
      this.one(`SELECT COUNT(DISTINCT userId) AS n FROM orders WHERE createdAt >= ? AND createdAt < ?`, r),
      this.one(`SELECT COUNT(DISTINCT userId) AS n FROM orders WHERE paidAt >= ? AND paidAt < ? AND status IN ('${PAID.join("','")}', '${OrderStatus.REFUNDING}', '${OrderStatus.REFUNDED}')`, r),
    ]);
    return [
      { step: '访问', value: num(visit.n) },
      { step: '查看局详情', value: num(view.n) },
      { step: '报名下单', value: num(order.n) },
      { step: '完成支付', value: num(paid.n) },
    ];
  }

  /** 平台分布 */
  async platforms({ from, to }: Range) {
    const rows = await this.q(
      `SELECT platform, COUNT(DISTINCT deviceId) AS devices FROM analytics_events WHERE createdAt >= ? AND createdAt < ? GROUP BY platform`, [from, to]);
    return rows.map((r: any) => ({ platform: r.platform, devices: num(r.devices) }));
  }
}
