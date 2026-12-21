<template>
  <div>
    <div class="bar">
      <el-input v-model="keyword" placeholder="手机号 / 昵称" clearable style="width: 240px" @change="load(1)" />
    </div>
    <el-table :data="list" stripe>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="nickname" label="昵称" />
      <el-table-column prop="phone" label="手机号" />
      <el-table-column label="角色" width="110"><template #default="{ row }">{{ ROLE[row.role] }}</template></el-table-column>
      <el-table-column label="注册时间" width="170"><template #default="{ row }">{{ dt(row.createdAt) }}</template></el-table-column>
      <el-table-column label="最近活跃" width="170"><template #default="{ row }">{{ dt(row.lastActiveAt) }}</template></el-table-column>
      <el-table-column label="状态" width="80"><template #default="{ row }"><el-tag :type="row.banned ? 'danger' : 'success'">{{ row.banned ? '封禁' : '正常' }}</el-tag></template></el-table-column>
      <el-table-column label="操作" width="160">
        <template #default="{ row }">
          <el-button link type="primary" @click="open(row.id)">详情</el-button>
          <el-button v-if="session.can('users:manage') && row.role !== 'admin'" link :type="row.banned ? 'success' : 'danger'" @click="ban(row)">{{ row.banned ? '解封' : '封禁' }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination layout="total, prev, pager, next" :total="total" :page-size="20" @current-change="load" />

    <el-drawer v-model="drawer" title="用户详情" size="55%">
      <template v-if="d">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="昵称">{{ d.user.nickname }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ d.user.phone || '-' }}</el-descriptions-item>
          <el-descriptions-item label="使用次数（埋点事件）">{{ d.usageCount }}</el-descriptions-item>
          <el-descriptions-item label="累计消费">{{ yuan(d.spent) }}</el-descriptions-item>
          <el-descriptions-item label="订单数">{{ d.orders.length }}</el-descriptions-item>
          <el-descriptions-item label="组局人">{{ d.organizer ? `${d.organizer.realName} · ${d.organizer.bar?.name}` : '否' }}</el-descriptions-item>
        </el-descriptions>
        <h4>订单</h4>
        <el-table :data="d.orders" size="small">
          <el-table-column prop="orderNo" label="订单号" width="210" />
          <el-table-column label="局"><template #default="{ row }">{{ row.party?.title }}</template></el-table-column>
          <el-table-column label="金额" width="90"><template #default="{ row }">{{ yuan(row.amount) }}</template></el-table-column>
          <el-table-column prop="status" label="状态" width="90" />
        </el-table>
        <h4>最近使用记录</h4>
        <el-table :data="d.recentEvents" size="small">
          <el-table-column label="时间" width="170"><template #default="{ row }">{{ dt(row.createdAt) }}</template></el-table-column>
          <el-table-column prop="event" label="事件" width="130" />
          <el-table-column prop="page" label="页面" />
          <el-table-column prop="platform" label="平台" width="100" />
        </el-table>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ElMessageBox } from 'element-plus';
import { dt, get, put, session, yuan } from '@/api/http';

const ROLE: Record<string, string> = { user: '用户', organizer: '组局人', admin: '管理员' };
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
.bar { margin-bottom: 12px; }
h4 { margin: 20px 0 8px; }
</style>
