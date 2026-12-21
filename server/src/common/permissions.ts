/**
 * 管理后台权限（RBAC）。
 * 每个管理员有一个 adminRole，角色决定拥有哪些权限点。
 * 要加新角色/新权限：只改这个文件，接口上用 @RequirePerm(Perm.XXX) 标注即可。
 */
export enum AdminRole {
  SUPER = 'super', // 超级管理员：所有权限，可管理其他管理员
  OPERATOR = 'operator', // 运营：数据、酒吧、组局人审核、局管理
  FINANCE = 'finance', // 财务：数据、订单、退款、结算
  SUPPORT = 'support', // 客服：用户查询、订单查询、售后处理
}

export enum Perm {
  STATS_VIEW = 'stats:view', // 数据看板
  USERS_VIEW = 'users:view', // 查用户及其使用数据
  USERS_MANAGE = 'users:manage', // 封禁/解封用户
  BARS_MANAGE = 'bars:manage', // 录入/编辑酒吧、地图点位
  ORGANIZERS_REVIEW = 'organizers:review', // 审核组局人
  PARTIES_MANAGE = 'parties:manage', // 查看/强制取消局
  ORDERS_VIEW = 'orders:view', // 查订单
  ORDERS_REFUND = 'orders:refund', // 发起退款
  AFTER_SALES_HANDLE = 'after_sales:handle', // 处理售后工单
  ADMINS_MANAGE = 'admins:manage', // 任免管理员、分配角色
  AUDIT_VIEW = 'audit:view', // 查看操作日志
}

export const ROLE_PERMS: Record<AdminRole, Perm[]> = {
  [AdminRole.SUPER]: Object.values(Perm),
  [AdminRole.OPERATOR]: [Perm.STATS_VIEW, Perm.USERS_VIEW, Perm.USERS_MANAGE, Perm.BARS_MANAGE, Perm.ORGANIZERS_REVIEW, Perm.PARTIES_MANAGE, Perm.ORDERS_VIEW],
  [AdminRole.FINANCE]: [Perm.STATS_VIEW, Perm.ORDERS_VIEW, Perm.ORDERS_REFUND],
  [AdminRole.SUPPORT]: [Perm.USERS_VIEW, Perm.ORDERS_VIEW, Perm.AFTER_SALES_HANDLE],
};

export const ROLE_LABEL: Record<AdminRole, string> = {
  [AdminRole.SUPER]: '超级管理员',
  [AdminRole.OPERATOR]: '运营',
  [AdminRole.FINANCE]: '财务',
  [AdminRole.SUPPORT]: '客服',
};

export const hasPerm = (role: AdminRole | null | undefined, perm: Perm) => !!role && (ROLE_PERMS[role] ?? []).includes(perm);
