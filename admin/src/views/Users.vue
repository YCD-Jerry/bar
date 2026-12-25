<template>
  <div class="panel">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索手机号 / 昵称" clearable style="width: 260px" :prefix-icon="Search" @change="load(1)" />
    </div>
    <el-table :data="list" stripe>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column label="昵称" min-width="130"><template #default="{ row }"><span class="u"><i :style="{ background: mateOf(row.id).bg }"><img :src="mateOf(row.id).src" alt="" /></i>{{ row.nickname }}</span></template></el-table-column>
      <el-table-column prop="phone" label="手机号" min-width="130" />
      <el-table-column label="角色" width="110"><template #default="{ row }"><span class="badge" :data-hue="ROLE[row.role][1]">{{ ROLE[row.role][0] }}</span></template></el-table-column>
      <el-table-column label="注册时间" width="130"><template #default="{ row }">{{ dt(row.createdAt) }}</template></el-table-column>
      <el-table-column label="最近活跃" width="130"><template #default="{ row }">{{ dt(row.lastActiveAt) }}</template></el-table-column>
      <el-table-column label="状态" width="80"><template #default="{ row }"><span class="badge" :data-hue="row.banned ? 'red' : 'gray'">{{ row.banned ? '封禁' : '正常' }}</span></template></el-table-column>
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="open(row.id)">详情</el-button>
          <el-button v-if="session.can('users:manage') && row.role !== 'admin'" link :type="row.banned ? 'success' : 'danger'" @click="ban(row)">{{ row.banned ? '解封' : '封禁' }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination layout="total, prev, pager, next" :total="total" :page-size="20" @current-change="load" />

    <el-drawer v-model="drawer" title="用户详情" size="min(760px, 100%)">
      <template v-if="d">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="昵称">{{ d.user.nickname }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ d.user.phone || '-' }}</el-descriptions-item>
          <el-descriptions-item label="使用次数（埋点事件）">{{ d.usageCount }}</el-descriptions-item>
          <el-descriptions-item label="累计消费">{{ yuan(d.spent) }}</el-descriptions-item>
          <el-descriptions-item label="订单数">{{ d.orders.length }}</el-descriptions-item>
          <el-descriptions-item label="组局人">{{ d.organizer ? `${d.organizer.realName}，${d.organizer.bar?.name}` : '否' }}</el-descriptions-item>
        </el-descriptions>
        <h4>订单</h4>
        <el-table :data="d.orders" size="small">
          <el-table-column prop="orderNo" label="订单号" width="210" />
          <el-table-column label="局" min-width="130"><template #default="{ row }">{{ row.party?.title }}</template></el-table-column>
          <el-table-column label="金额" width="90"><template #default="{ row }">{{ yuan(row.amount) }}</template></el-table-column>
          <el-table-column label="状态" width="100"><template #default="{ row }"><span class="badge" :data-hue="ORDER_STATUS[row.status][1]">{{ ORDER_STATUS[row.status][0] }}</span></template></el-table-column>
        </el-table>
        <h4>最近使用记录</h4>
        <el-table :data="d.recentEvents" size="small">
          <el-table-column label="时间" width="130"><template #default="{ row }">{{ dt(row.createdAt) }}</template></el-table-column>
          <el-table-column label="事件" width="130"><template #default="{ row }">{{ EVENT_NAME[row.event] ?? row.event }}</template></el-table-column>
          <el-table-column label="页面" min-width="130"><template #default="{ row }">{{ PAGE_NAME[row.page] ?? row.page }}</template></el-table-column>
          <el-table-column label="平台" width="100"><template #default="{ row }">{{ PLAT[row.platform] ?? row.platform }}</template></el-table-column>
        </el-table>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ElMessageBox } from 'element-plus';
import { Search } from '@element-plus/icons-vue';
import { dt, get, put, session, yuan } from '@/api/http';
import { EVENT_NAME, ORDER_STATUS, PAGE_NAME, PLAT } from '@/utils';
import { mateOf } from '@/mates';

const ROLE: Record<string, [string, string]> = { user: ['用户', 'gray'], organizer: ['组局人', 'blue'], admin: ['管理员', 'pink'] };
const list = ref<any[]>([]);
const total = ref(0);
const keyword = ref('');
const drawer = ref(false);
const d = ref<any>(null);

async function load(page = 1) {
  const r = await get('/admin/users', { page, keyword: keyword.value });
  list.value = r.list;
  total.value = r.total;
}
async function open(id: number) {
  d.value = await get(`/admin/users/${id}`);
  drawer.value = true;
}
async function ban(row: any) {
  await ElMessageBox.confirm(`确定${row.banned ? '解封' : '封禁'}「${row.nickname}」？`);
  await put(`/admin/users/${row.id}/ban`, { banned: !row.banned });
  load();
}
onMounted(load);
</script>

<style scoped>
h4 { margin: 24px 0 8px; font-family: var(--font-display); font-size: 20px; }
.u { display: flex; align-items: center; gap: 10px; font-weight: 700; }
.u i { flex: none; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; }
.u img { width: 27px; }
</style>
