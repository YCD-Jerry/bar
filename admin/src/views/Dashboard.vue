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

    <div class="kpis" v-if="ov">
      <div v-for="(c, i) in cards" :key="c.label" class="kpi" :class="{ solid: i < 4 }" :data-hue="c.hue">
        <div class="kpi-top">
          <span class="kpi-label">{{ c.label }}</span>
          <el-icon class="kpi-icon"><component :is="c.icon" /></el-icon>
        </div>
        <div class="kpi-value num">{{ c.value }}</div>
        <div class="kpi-sub">{{ c.sub }}</div>
      </div>
    </div>

    <div class="row">
      <section class="panel span-2">
        <div class="panel-title">使用趋势 <span class="en">USAGE</span></div>
        <div ref="trendEl" class="chart" />
      </section>
      <section class="panel">
        <div class="panel-title">报名转化漏斗 <span class="en">FUNNEL</span></div>
        <div ref="funnelEl" class="chart" />
      </section>
    </div>

    <div class="row">
      <section class="panel span-2">
        <div class="panel-title">交易额与平台收入（元） <span class="en">REVENUE</span></div>
        <div ref="moneyEl" class="chart" />
      </section>
      <section class="panel">
        <div class="panel-title">平台分布 <span class="en">PLATFORM</span></div>
        <div ref="platEl" class="chart" />
      </section>
    </div>

    <div class="row half">
      <section class="panel">
        <div class="panel-title">页面访问排行 <span class="en">TOP PAGES</span></div>
        <div v-for="(p, i) in pages" :key="p.page" class="rank">
          <span class="idx num" :class="{ top: i < 3 }">{{ String(i + 1).padStart(2, '0') }}</span>
          <span class="rank-name">{{ PAGE_NAME[p.page] ?? p.page }}</span>
          <div class="rank-bar"><i :style="{ width: (p.pv / maxPv) * 100 + '%' }" /></div>
          <span class="num rank-val">{{ p.pv }}<small> / {{ p.uv }}台</small></span>
        </div>
        <div v-if="!pages.length" class="empty">暂无数据</div>
      </section>
      <section class="panel">
        <div class="panel-title">功能使用次数 <span class="en">EVENTS</span></div>
        <div v-for="e in events" :key="e.event" class="ev">
          <span>{{ EVENT_NAME[e.event] ?? e.event }}</span>
          <span class="num ev-val">{{ e.count }}</span>
          <span class="ev-dev">{{ e.devices }} 台设备</span>
        </div>
        <div v-if="!events.length" class="empty">暂无数据</div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, markRaw, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import type { ECharts } from 'echarts';
import { Refresh, Iphone, Pointer, UserFilled, Tickets, Money, Coin, Calendar, Bell } from '@element-plus/icons-vue';
import { get, yuan } from '@/api/http';
import { cssVar, initChart } from '@/charts';

const PAGE_NAME: Record<string, string> = {
  'pages/index/index': '首页 · 局列表', 'pages/map/map': '酒鬼地图', 'pages/games/games': '小游戏', 'pages/mine/mine': '我的',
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
const maxPv = computed(() => Math.max(1, ...pages.value.map((p) => p.pv)));
const trendEl = ref<HTMLElement>();
const funnelEl = ref<HTMLElement>();
const moneyEl = ref<HTMLElement>();
const platEl = ref<HTMLElement>();
const charts: ECharts[] = [];

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
const cards = computed(() => {
  const o = ov.value;
  return [
    { label: '活跃设备', value: o.activeDevices, sub: `登录用户 ${o.activeUsers}`, hue: 'blue', icon: markRaw(Iphone) },
    { label: '启动次数', value: o.launches, sub: `页面访问 ${o.pageViews}`, hue: 'yellow', icon: markRaw(Pointer) },
    { label: '新增用户', value: o.newUsers, sub: `累计 ${o.totalUsers}`, hue: 'pink', icon: markRaw(UserFilled) },
    { label: '付款订单', value: o.paidOrders, sub: `付款人数 ${o.payingUsers}`, hue: 'green', icon: markRaw(Tickets) },
    { label: '交易额 GMV', value: yuan(o.gmv), sub: `退款 ${yuan(o.refundAmount)} · ${o.refundOrders} 单`, hue: 'red', icon: markRaw(Money) },
    { label: '平台收入', value: yuan(o.platformRevenue), sub: `营销分成 ${yuan(o.organizerPayout)}`, hue: 'pink', icon: markRaw(Coin) },
    { label: '发局数', value: o.partiesCreated, sub: `成局率 ${pct(o.partySuccessRate)}`, hue: 'purple', icon: markRaw(Calendar) },
    { label: '待处理', value: o.pendingOrganizers + o.openAfterSales, sub: `审核 ${o.pendingOrganizers} · 售后 ${o.openAfterSales}`, hue: 'ink', icon: markRaw(Bell) },
  ];
});

function draw(el: HTMLElement | undefined, opt: any) {
  if (!el) return;
  const c = initChart(el);
  if (!charts.includes(c)) charts.push(c);
  c.setOption(opt, true);
}

async function load() {
  const q = { from: new Date(Date.now() - days.value * 86_400_000).toISOString() };
  const [o, daily, funnel, p, e, plat] = await Promise.all([
    get('/admin/stats/overview', q), get<any[]>('/admin/stats/daily', q), get<any[]>('/admin/stats/funnel', q),
    get<any[]>('/admin/stats/pages', q), get<any[]>('/admin/stats/events', q), get<any[]>('/admin/stats/platforms', q),
  ]);
  ov.value = o;
  pages.value = p.slice(0, 8);
  events.value = e;
  await nextTick();
  const x = daily.map((d) => d.day.slice(5));
  const [blue, red, green, yellow, pink, purple, ink] = ['--blue', '--red', '--green', '--yellow', '--pink', '--purple', '--ink'].map(cssVar);
  const grid = { left: 40, right: 16, top: 44, bottom: 28 };
  draw(trendEl.value, {
    tooltip: { trigger: 'axis' }, legend: { top: 0, right: 0 }, grid,
    xAxis: { type: 'category', data: x }, yAxis: { type: 'value', minInterval: 1 },
    series: [
      { name: '日活设备', type: 'line', data: daily.map((d) => d.dau), color: blue, areaStyle: { color: blue, opacity: 0.12 } },
      { name: '启动次数', type: 'line', data: daily.map((d) => d.launches), color: red },
      { name: '页面访问', type: 'line', data: daily.map((d) => d.pageViews), color: green },
      { name: '新增用户', type: 'bar', barMaxWidth: 16, data: daily.map((d) => d.newUsers), color: yellow },
    ],
  });
  draw(moneyEl.value, {
    tooltip: { trigger: 'axis', valueFormatter: (v: number) => `¥${v.toFixed(2)}` }, legend: { top: 0, right: 0 }, grid: { ...grid, left: 56 },
    xAxis: { type: 'category', data: x }, yAxis: { type: 'value' },
    series: [
      { name: 'GMV', type: 'bar', barMaxWidth: 26, data: daily.map((d) => d.gmv / 100), color: ink },
      { name: '平台收入', type: 'bar', barMaxWidth: 26, data: daily.map((d) => d.platformRevenue / 100), color: pink },
    ],
  });
  draw(funnelEl.value, {
    tooltip: {},
    color: [blue, purple, pink, yellow],
    series: [{
      type: 'funnel', sort: 'none', left: 0, right: 0, top: 6, bottom: 6, gap: 6, minSize: '30%',
      label: { position: 'inside', formatter: '{b}\n{c}', color: '#fff', fontWeight: 900, fontSize: 13, lineHeight: 17 },
      itemStyle: { borderWidth: 0, borderRadius: 12 },
      data: funnel.map((f, i) => ({ name: f.step, value: f.value, label: i === 3 ? { color: ink } : undefined })),
    }],
  });
  const PLAT: Record<string, string> = { 'mp-weixin': '微信小程序', app: 'APP', h5: 'H5', web: '网页' };
  const total = plat.reduce((s, p) => s + p.devices, 0);
  draw(platEl.value, {
    tooltip: {}, legend: { bottom: 0 }, color: [green, blue, yellow, pink],
    title: { text: String(total), subtext: '台设备', left: 'center', top: '33%', textStyle: { color: ink, fontSize: 44, fontFamily: cssVar('--font-num'), fontWeight: 400 }, subtextStyle: { color: cssVar('--mute'), fontWeight: 700 } },
    series: [{
      type: 'pie', radius: ['58%', '80%'], center: ['50%', '44%'], padAngle: 4, label: { show: false },
      itemStyle: { borderRadius: 12 },
      data: plat.map((p) => ({ name: PLAT[p.platform] ?? p.platform, value: p.devices })),
    }],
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
.between { justify-content: space-between; }
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 16px; }
.kpi { position: relative; overflow: hidden; padding: 20px 22px 18px; border-radius: var(--radius); background: var(--card); transition: transform .18s; }
.kpi:hover { transform: translateY(-3px) rotate(-.4deg); }
.kpi-top { display: flex; justify-content: space-between; align-items: center; }
.kpi-label { font-weight: 800; font-size: 14px; color: var(--ink-2); }
.kpi-icon { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; font-size: 17px; background: var(--hue); color: var(--on); }
.kpi-value { font-size: 52px; line-height: 1; margin: 14px 0 8px; color: var(--ink); }
.kpi-sub { font-size: 12px; font-weight: 700; color: var(--mute); }
/* 第一排：整块平涂色 */
.kpi.solid { background: var(--hue); color: var(--on); }
.kpi.solid .kpi-label, .kpi.solid .kpi-value, .kpi.solid .kpi-sub { color: var(--on); }
.kpi.solid .kpi-sub { opacity: .8; }
.kpi.solid .kpi-icon { background: var(--on); color: var(--hue); }
.kpi.solid::after { content: ''; position: absolute; right: -36px; bottom: -36px; width: 120px; height: 120px; border-radius: 50%; background: var(--on); opacity: .12; }

.row { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; margin-bottom: 16px; }
.row.half { grid-template-columns: 1fr 1fr; }
.row .panel + .panel { margin-top: 0; }
.chart { height: 300px; }

.rank { display: grid; grid-template-columns: 34px 120px 1fr 100px; align-items: center; gap: 12px; padding: 9px 0; font-size: 14px; font-weight: 700; }
.idx { font-size: 22px; color: #c9c7be; }
.idx.top { color: var(--ink); }
.rank-name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rank-bar { height: 12px; background: #f0eee6; border-radius: 12px; overflow: hidden; }
.rank-bar i { display: block; height: 100%; border-radius: 12px; background: var(--blue); }
.rank:nth-child(2) .rank-bar i { background: var(--red); }
.rank:nth-child(3) .rank-bar i { background: var(--yellow); }
.rank:nth-child(4) .rank-bar i { background: var(--green); }
.rank-val { text-align: right; font-size: 22px; }
.rank-val small { color: var(--mute); font-size: 12px; font-family: var(--font-body); font-weight: 700; }
.ev { display: grid; grid-template-columns: 1fr 90px 90px; align-items: center; padding: 11px 0; font-size: 14px; font-weight: 700; border-bottom: 2px dotted var(--line); }
.ev:last-child { border-bottom: none; }
.ev-val { text-align: right; font-size: 26px; }
.ev-dev { text-align: right; color: var(--mute); font-size: 12px; }
.empty { color: var(--mute); text-align: center; padding: 40px 0; font-weight: 700; }
@media (max-width: 1200px) { .kpis { grid-template-columns: repeat(2, 1fr); } .row, .row.half { grid-template-columns: 1fr; } }
</style>
