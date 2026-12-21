<template>
  <div>
    <el-select v-model="status" placeholder="全部状态" clearable style="width: 160px; margin-bottom: 12px" @change="load(1)">
      <el-option v-for="(v, k) in STATUS" :key="k" :label="v" :value="k" />
    </el-select>
    <el-table :data="list" stripe>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="title" label="标题" />
      <el-table-column label="酒吧"><template #default="{ row }">{{ row.bar?.name }}</template></el-table-column>
      <el-table-column label="组局人" width="90"><template #default="{ row }">{{ row.organizer?.realName }}</template></el-table-column>
      <el-table-column label="开场" width="170"><template #default="{ row }">{{ dt(row.startAt) }}</template></el-table-column>
      <el-table-column label="人数" width="120"><template #default="{ row }">{{ row.paidCount }}付 / {{ row.joinedCount }}占 / {{ row.maxPeople }}</template></el-table-column>
      <el-table-column label="卡座成本" width="100"><template #default="{ row }">{{ yuan(row.tableCost) }}</template></el-table-column>
      <el-table-column label="状态" width="90"><template #default="{ row }">{{ STATUS[row.status] }}</template></el-table-column>
      <el-table-column label="操作" width="100">
        <template #default="{ row }">
          <el-button v-if="['open', 'full', 'confirmed'].includes(row.status) && session.can('orders:refund')" link type="danger" @click="cancel(row)">强制取消</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination layout="total, prev, pager, next" :total="total" :page-size="20" @current-change="load" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ElMessageBox } from 'element-plus';
import { dt, get, post, session, yuan } from '@/api/http';

const STATUS: Record<string, string> = { open: '招募中', full: '已满员', confirmed: '已成局', cancelled: '已取消', finished: '已结束' };
const status = ref('');
const list = ref<any[]>([]);
const total = ref(0);
async function load(page = 1) {
  const r = await get('/admin/parties', { page, status: status.value });
  list.value = r.list;
  total.value = r.total;
}
async function cancel(row: any) {
  await ElMessageBox.confirm(`强制取消「${row.title}」？已付款用户将全额退款。`, '确认', { type: 'warning' });
  await post(`/admin/parties/${row.id}/cancel`);
  load();
}
onMounted(load);
</script>
