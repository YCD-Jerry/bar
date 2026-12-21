<template>
  <div>
    <div class="bar">
      <el-radio-group v-model="days" @change="load">
        <el-radio-button :value="1">今天</el-radio-button>
        <el-radio-button :value="7">近 7 天</el-radio-button>
        <el-radio-button :value="30">近 30 天</el-radio-button>
      </el-radio-group>
      <el-button @click="load">刷新</el-button>
    </div>

    <el-row :gutter="12" v-if="ov">
      <el-col :span="6" v-for="c in cards" :key="c.label">
        <el-card shadow="never" class="stat">
          <div class="label">{{ c.label }}</div>
          <div class="value">{{ c.value }}</div>
          <div class="sub">{{ c.sub }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="12">
      <el-col :span="16"><el-card shadow="never" header="使用趋势"><div ref="trendEl" class="chart" /></el-card></el-col>
      <el-col :span="8"><el-card shadow="never" header="报名转化漏斗"><div ref="funnelEl" class="chart" /></el-card></el-col>
    </el-row>
    <el-row :gutter="12">
      <el-col :span="16"><el-card shadow="never" header="交易额与平台收入（元）"><div ref="moneyEl" class="chart" /></el-card></el-col>
      <el-col :span="8"><el-card shadow="never" header="平台分布（设备数）"><div ref="platEl" class="chart" /></el-card></el-col>
    </el-row>

    <el-row :gutter="12">
      <el-col :span="12">
        <el-card shadow="never" header="页面访问排行">
          <el-table :data="pages" size="small" max-height="360">
            <el-table-column label="页面"><template #default="{ row }">{{ PAGE_NAME[row.page] ?? row.page }}</template></el-table-column>
            <el-table-column prop="pv" label="访问次数" width="100" />
            <el-table-column prop="uv" label="访问设备" width="100" />
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="never" header="功能使用次数">
          <el-table :data="events" size="small" max-height="360">
            <el-table-column label="事件"><template #default="{ row }">{{ EVENT_NAME[row.event] ?? row.event }}</template></el-table-column>
            <el-table-column prop="count" label="次数" width="100" />
            <el-table-column prop="devices" label="设备数" width="100" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import * as echarts from 'echarts';
import { get, yuan } from '@/api/http';

const PAGE_NAME: Record<string, string> = {
  'pages/index/index': '首页·局列表', 'pages/map/map': '酒鬼地图', 'pages/games/games': '小游戏', 'pages/mine/mine': '我的',
  'pages/party/detail': '局详情', 'pages/bar/detail': '酒吧详情', 'pages/order/list': '我的订单', 'pages/order/detail': '订单详情',
  'pages/login/login': '登录', 'organizer/home': '组局人工作台', 'organizer/create': '发布新局', 'organizer/detail': '局管理(组局人)', 'organizer/apply': '申请组局人',
};
const EVENT_NAME: Record<string, string> = {
  app_launch: '启动应用', page_view: '页面访问', game_play: '玩小游戏', map_marker_tap: '地图点击酒吧', join_click: '点击报名', share: '分享',
};

const days = ref(7);
const ov = ref<any>(null);
const pages = ref<any[]>([]);
const events = ref<any[]>([]);
const trendEl = ref<HTMLElement>();
const funnelEl = ref<HTMLElement>();
const moneyEl = ref<HTMLElement>();
const platEl = ref<HTMLElement>();
const charts: echarts.ECharts[] = [];

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
const cards = computed(() => {
  const o = ov.value;
  return [
    { label: '活跃设备', value: o.activeDevices, sub: `登录用户 ${o.activeUsers}` },
    { label: '启动次数', value: o.launches, sub: `页面访问 ${o.pageViews}` },
    { label: '新增用户', value: o.newUsers, sub: `累计 ${o.totalUsers}` },
    { label: '付款订单', value: o.paidOrders, sub: `付款人数 ${o.payingUsers}` },
    { label: '交易额 GMV', value: yuan(o.gmv), sub: `退款 ${yuan(o.refundAmount)}（${o.refundOrders} 单）` },
    { label: '平台收入', value: yuan(o.platformRevenue), sub: `营销分成 ${yuan(o.organizerPayout)}` },
    { label: '发局数', value: o.partiesCreated, sub: `成局率 ${pct(o.partySuccessRate)}` },
    { label: '待处理', value: o.pendingOrganizers + o.openAfterSales, sub: `组局人审核 ${o.pendingOrganizers} · 售后 ${o.openAfterSales}` },
  ];
});

function chart(el: HTMLElement | undefined, opt: echarts.EChartsOption) {
  if (!el) return;
  const c = echarts.getInstanceByDom(el) ?? echarts.init(el);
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
  pages.value = p;
  events.value = e;
  await nextTick();
  const x = daily.map((d) => d.day);
  chart(trendEl.value, {
    tooltip: { trigger: 'axis' }, legend: {}, grid: { left: 40, right: 20, bottom: 30 },
    xAxis: { type: 'category', data: x }, yAxis: { type: 'value' },
    series: [
      { name: '日活设备', type: 'line', data: daily.map((d) => d.dau), smooth: true },
      { name: '启动次数', type: 'line', data: daily.map((d) => d.launches), smooth: true },
      { name: '页面访问', type: 'line', data: daily.map((d) => d.pageViews), smooth: true },
      { name: '新增用户', type: 'bar', data: daily.map((d) => d.newUsers) },
    ],
  });
  chart(moneyEl.value, {
    tooltip: { trigger: 'axis' }, legend: {}, grid: { left: 50, right: 20, bottom: 30 },
    xAxis: { type: 'category', data: x }, yAxis: { type: 'value' },
    series: [
      { name: 'GMV', type: 'bar', data: daily.map((d) => d.gmv / 100) },
      { name: '平台收入', type: 'bar', data: daily.map((d) => d.platformRevenue / 100) },
    ],
  });
  chart(funnelEl.value, {
    tooltip: {},
    series: [{ type: 'funnel', sort: 'none', left: 10, right: 10, label: { position: 'inside', formatter: '{b}  {c}' }, data: funnel.map((f) => ({ name: f.step, value: f.value })) }],
  });
  chart(platEl.value, {
    tooltip: {},
    series: [{ type: 'pie', radius: ['40%', '70%'], data: plat.map((p) => ({ name: { 'mp-weixin': '微信小程序', app: 'APP', h5: 'H5' }[p.platform as string] ?? p.platform, value: p.devices })) }],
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
.bar { display: flex; justify-content: space-between; margin-bottom: 12px; }
.el-row { margin-bottom: 12px; }
.stat { margin-bottom: 12px; }
.label { color: #888; font-size: 13px; }
.value { font-size: 26px; font-weight: 700; margin: 6px 0; }
.sub { color: #aaa; font-size: 12px; }
.chart { height: 300px; }
</style>
