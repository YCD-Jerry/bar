<template>
  <div>
    <div class="toolbar between">
      <el-radio-group v-model="days" @change="load">
        <el-radio-button :value="1">今天</el-radio-button>
        <el-radio-button :value="7">近 7 天</el-radio-button>
        <el-radio-button :value="30">近 30 天</el-radio-button>
      </el-radio-group>
      <el-button :icon="Refresh" round @click="load">刷新</el-button>
    </div>

    <div class="heroes" v-if="ov">
      <section class="hero">
        <p class="lab">{{ days === 1 ? '今天' : `近 ${days} 天` }}交易额</p>
        <p class="big">{{ yuan(ov.gmv) }}</p>
        <p class="lab">平台收入 {{ yuan(ov.platformRevenue) }}，营销分成 {{ yuan(ov.organizerPayout) }}，退款 {{ yuan(ov.refundAmount) }}</p>
        <img class="hero-art" :src="mateOf(2).src" alt="" />
      </section>
      <section class="todo" :class="{ busy: todos.length }">
        <p class="big sm">{{ todos.length ? '有人在等你' : '都处理完了' }}</p>
        <router-link v-for="t in todos" :key="t.to" :to="t.to" class="todo-a">{{ t.text }}</router-link>
        <img v-if="!todos.length" class="todo-art" :src="mateOf(10).src" alt="" />
      </section>
    </div>

    <div class="stats" v-if="ov">
      <div v-for="c in stats" :key="c.label" class="stat">
        <p class="stat-l">{{ c.label }}</p>
        <p class="num stat-v">{{ c.value }}</p>
        <p class="stat-s">{{ c.sub }}</p>
      </div>
    </div>

    <div class="row">
      <section class="panel">
        <div class="panel-title">每天有多少人用</div>
        <div ref="trendEl" class="chart" />
      </section>
      <section class="panel">
        <div class="panel-title">从看到局到付款</div>
        <div v-for="(f, i) in funnel" :key="f.step" class="bar-row">
          <div class="bar-t"><span>{{ f.step }}</span><span><b class="num">{{ f.value }}</b><small v-if="i && funnel[i - 1].value">，上一步的 {{ Math.round((f.value / funnel[i - 1].value) * 100) }}%</small></span></div>
          <div class="bar"><i :style="{ width: share(f.value, funnel.map((x) => x.value)) }" /></div>
        </div>
      </section>
    </div>

    <div class="row">
      <section class="panel">
        <div class="panel-title">每天收了多少钱（元）</div>
        <div ref="moneyEl" class="chart" />
      </section>
      <section class="panel">
        <div class="panel-title">从哪儿打开的</div>
        <div v-for="p in platforms" :key="p.platform" class="bar-row">
          <div class="bar-t"><span>{{ PLAT[p.platform] ?? p.platform }}</span><span><b class="num">{{ p.devices }}</b><small> 台设备</small></span></div>
          <div class="bar"><i :style="{ width: share(p.devices, platforms.map((x) => x.devices)) }" /></div>
        </div>
        <div v-if="!platforms.length" class="empty">暂无数据</div>
      </section>
    </div>

    <div class="row half">
      <section class="panel">
        <div class="panel-title">大家在看哪些页面</div>
        <div v-for="p in pages" :key="p.page" class="bar-row">
          <div class="bar-t"><span>{{ PAGE_NAME[p.page] ?? p.page }}</span><span><b class="num">{{ p.pv }}</b><small> 次，{{ p.uv }} 台设备</small></span></div>
          <div class="bar"><i :style="{ width: share(p.pv, pages.map((x) => x.pv)) }" /></div>
        </div>
        <div v-if="!pages.length" class="empty">暂无数据</div>
      </section>
      <section class="panel">
        <div class="panel-title">大家在用什么功能</div>
        <div v-for="e in events" :key="e.event" class="bar-row">
          <div class="bar-t"><span>{{ EVENT_NAME[e.event] ?? e.event }}</span><span><b class="num">{{ e.count }}</b><small> 次，{{ e.devices }} 台设备</small></span></div>
          <div class="bar"><i :style="{ width: share(e.count, events.map((x) => x.count)) }" /></div>
        </div>
        <div v-if="!events.length" class="empty">暂无数据</div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import type { ECharts } from 'echarts';
import { Refresh } from '@element-plus/icons-vue';
import { get, session, yuan as yuan2 } from '@/api/http';
import { cssVar, initChart } from '@/charts';
import { mateOf } from '@/mates';

const PAGE_NAME: Record<string, string> = {
  'pages/index/index': '首页', 'pages/map/map': '酒鬼地图', 'pages/games/games': '小游戏', 'pages/mine/mine': '我的',
  'pages/party/detail': '局详情', 'pages/bar/detail': '酒吧详情', 'pages/order/list': '我的订单', 'pages/order/detail': '订单详情',
  'pages/login/login': '登录', 'organizer/home': '组局人工作台', 'organizer/create': '发布新局', 'organizer/detail': '局管理（组局人）', 'organizer/apply': '申请组局人',
};
const EVENT_NAME: Record<string, string> = {
  app_launch: '启动应用', page_view: '页面访问', game_play: '玩小游戏', map_marker_tap: '地图点酒吧', join_click: '点击报名', share: '分享',
};

const days = ref(7);
const ov = ref<any>(null);
const pages = ref<any[]>([]);
const events = ref<any[]>([]);
const funnel = ref<Array<{ step: string; value: number }>>([]);
const platforms = ref<Array<{ platform: string; devices: number }>>([]);
const trendEl = ref<HTMLElement>();
const moneyEl = ref<HTMLElement>();
const charts: ECharts[] = [];

const PLAT: Record<string, string> = { 'mp-weixin': '微信小程序', app: 'APP', h5: '手机网页', web: '网页' };
const yuan = (fen: number) => yuan2(fen).replace(/\.00$/, '');
const share = (v: number, all: number[]) => `${(v / Math.max(1, ...all)) * 100}%`;
const stats = computed(() => {
  const o = ov.value;
  return [
    { label: '活跃设备', value: o.activeDevices, sub: `其中 ${o.activeUsers} 人登录了` },
    { label: '启动次数', value: o.launches, sub: `看了 ${o.pageViews} 个页面` },
    { label: '新增用户', value: o.newUsers, sub: `累计 ${o.totalUsers} 人` },
    { label: '付款订单', value: o.paidOrders, sub: `${o.payingUsers} 人付过款` },
    { label: '发出的局', value: o.partiesCreated, sub: `成局率 ${Math.round(o.partySuccessRate * 100)}%` },
  ];
});
/** 只列出当前管理员有权限处理的 */
const todos = computed(() => [
  { n: ov.value.pendingOrganizers, to: '/organizers', perm: 'organizers:review', text: `${ov.value.pendingOrganizers} 个组局人待审核` },
  { n: ov.value.openAfterSales, to: '/after-sales', perm: 'after_sales:handle', text: `${ov.value.openAfterSales} 个售后待处理` },
].filter((t) => t.n && session.can(t.perm)));

function draw(el: HTMLElement | undefined, opt: any) {
  if (!el) return;
  const c = initChart(el);
  if (!charts.includes(c)) charts.push(c);
  c.setOption(opt, true);
}

async function load() {
  const q = { from: new Date(Date.now() - days.value * 86_400_000).toISOString() };
  const [o, daily, fn, p, e, plat] = await Promise.all([
    get('/admin/stats/overview', q), get<any[]>('/admin/stats/daily', q), get<any[]>('/admin/stats/funnel', q),
    get<any[]>('/admin/stats/pages', q), get<any[]>('/admin/stats/events', q), get<any[]>('/admin/stats/platforms', q),
  ]);
  ov.value = o;
  pages.value = p.slice(0, 8);
  events.value = e;
  funnel.value = fn;
  platforms.value = plat;
  await nextTick();
  const x = daily.map((d) => d.day.slice(5));
  const grid = { left: 8, right: 16, top: 44, bottom: 4, containLabel: true };
  const line = (name: string, key: string, color: string) => ({ name, type: 'line', data: daily.map((d) => d[key]), color: cssVar(color), showSymbol: daily.length < 2 });
  const bar = (name: string, key: string, color: string) => ({ name, type: 'bar', barMaxWidth: 18, barGap: '12%', data: daily.map((d) => d[key] / 100), color: cssVar(color) });
  const base = { legend: { top: 0, left: 0 }, grid, xAxis: { type: 'category', data: x } };
  draw(trendEl.value, {
    ...base, tooltip: { trigger: 'axis' }, yAxis: { type: 'value', minInterval: 1 },
    series: [line('活跃设备', 'dau', '--blue'), line('启动次数', 'launches', '--red'), line('页面访问', 'pageViews', '--chart-teal')],
  });
  draw(moneyEl.value, {
    ...base, tooltip: { trigger: 'axis', valueFormatter: (v: number) => `¥${v.toFixed(2)}` }, yAxis: { type: 'value' },
    series: [bar('交易额', 'gmv', '--blue'), bar('平台收入', 'platformRevenue', '--red')],
  });
}

const resize = () => charts.forEach((c) => c.resize());
onMounted(() => {
  load();
  window.addEventListener('resize', resize);
});
onBeforeUnmount(() => {
  window.removeEventListener('resize', resize);
  charts.forEach((c) => c.dispose());
});
</script>

<style scoped>
p { margin: 0; }
.between { justify-content: space-between; }
.heroes { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; margin-bottom: 16px; }
.hero, .todo { position: relative; overflow: hidden; min-height: 208px; box-sizing: border-box; padding: 28px 32px; border-radius: 36px; }
.hero { background: var(--blue); color: #fff; padding-right: 220px; }
.lab { font-size: 15px; font-weight: 700; line-height: 1.6; }
.big { font-family: var(--font-display); font-weight: 700; font-size: clamp(56px, 6.4vw, 100px); line-height: 1.12; letter-spacing: -.02em; }
.big.sm { font-size: 40px; letter-spacing: 0; margin-bottom: 14px; }
.hero-art { position: absolute; right: 14px; bottom: -22px; width: 210px; }
.todo { background: var(--lime); }
.todo.busy { background: var(--pink); }
.todo-art { position: absolute; right: 10px; bottom: -14px; width: 130px; }
.todo-a { display: block; width: fit-content; margin-top: 8px; padding: 11px 20px; border-radius: 999px; background: var(--ink); color: #fff; font-weight: 700; text-decoration: none; }
.todo-a:hover { background: #fff; color: var(--ink); }
.stats { display: grid; grid-template-columns: repeat(5, 1fr); margin-bottom: 16px; padding: 22px 8px; border-radius: var(--radius); background: var(--card); }
.stat { padding: 0 22px; }
.stat-l { font-weight: 700; font-size: 14px; }
.stat-v { font-size: 46px; line-height: 1.2; }
.stat-s { font-size: 13px; font-weight: 600; color: #6d6e79; }

.row { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; margin-bottom: 16px; }
.row.half { grid-template-columns: 1fr 1fr; }
.row .panel + .panel { margin-top: 0; }
.chart { height: 290px; }
.bar-row { margin-bottom: 16px; }
.bar-t { display: flex; justify-content: space-between; align-items: baseline; font-size: 15px; font-weight: 700; }
.bar-t b { font-size: 24px; }
.bar-t small { font-size: 13px; font-weight: 600; color: #6d6e79; }
.bar { height: 14px; margin-top: 4px; border-radius: 4px; background: var(--paper); overflow: hidden; }
.bar i { display: block; height: 100%; border-radius: 0 4px 4px 0; background: var(--blue); }
@media (max-width: 1200px) { .heroes, .row, .row.half { grid-template-columns: 1fr; } .stats { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); row-gap: 18px; } }
</style>
