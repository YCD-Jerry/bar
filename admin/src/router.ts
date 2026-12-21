import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router';
import { get, session, AdminMe } from './api/http';

/** meta.perm：进入该页面需要的权限点，菜单也按它过滤 */
export const menuRoutes: RouteRecordRaw[] = [
  { path: 'dashboard', component: () => import('./views/Dashboard.vue'), meta: { title: '数据看板', en: 'DASHBOARD', icon: 'DataAnalysis', perm: 'stats:view' } },
  { path: 'users', component: () => import('./views/Users.vue'), meta: { title: '用户', en: 'USERS', icon: 'User', perm: 'users:view' } },
  { path: 'organizers', component: () => import('./views/Organizers.vue'), meta: { title: '组局人审核', en: 'ORGANIZERS', icon: 'Stamp', perm: 'organizers:review' } },
  { path: 'bars', component: () => import('./views/Bars.vue'), meta: { title: '酒吧 / 地图点位', en: 'BARS & MAP', icon: 'MapLocation', perm: 'bars:manage' } },
  { path: 'parties', component: () => import('./views/Parties.vue'), meta: { title: '局管理', en: 'PARTIES', icon: 'Calendar', perm: 'parties:manage' } },
  { path: 'orders', component: () => import('./views/Orders.vue'), meta: { title: '订单', en: 'ORDERS', icon: 'Tickets', perm: 'orders:view' } },
  { path: 'after-sales', component: () => import('./views/AfterSales.vue'), meta: { title: '售后工单', en: 'AFTER-SALES', icon: 'Service', perm: 'after_sales:handle' } },
  { path: 'admins', component: () => import('./views/Admins.vue'), meta: { title: '管理员与权限', en: 'ADMINS', icon: 'Key', perm: 'admins:manage' } },
  { path: 'audit', component: () => import('./views/AuditLogs.vue'), meta: { title: '操作日志', en: 'AUDIT LOG', icon: 'Document', perm: 'audit:view' } },
];

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/login', component: () => import('./views/Login.vue') },
    { path: '/', component: () => import('./views/Layout.vue'), children: menuRoutes },
  ],
});

router.beforeEach(async (to) => {
  if (to.path === '/login') return true;
  if (!session.token) return '/login';
  if (!session.me) {
    try {
      session.me = await get<AdminMe>('/admin/me');
    } catch {
      session.logout();
      return '/login';
    }
  }
  const allowed = menuRoutes.filter((r) => session.can(r.meta!.perm as string));
  if (to.path === '/') return allowed.length ? `/${allowed[0].path}` : '/login';
  const perm = to.meta.perm as string | undefined;
  if (perm && !session.can(perm)) return allowed.length ? `/${allowed[0].path}` : '/login';
  return true;
});
