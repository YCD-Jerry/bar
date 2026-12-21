<template>
  <div>
    <div class="bar">
      <el-input v-model="keyword" placeholder="订单号" clearable style="width: 240px" @change="load(1)" />
      <el-select v-model="status" placeholder="全部状态" clearable style="width: 140px" @change="load(1)">
        <el-option v-for="(v, k) in STATUS" :key="k" :label="v" :value="k" />
      </el-select>
    </div>
    <el-table :data="list" stripe>
      <el-table-column prop="orderNo" label="订单号" width="210" />
      <el-table-column label="用户"><template #default="{ row }">{{ row.user?.nickname }} {{ row.user?.phone }}</template></el-table-column>
      <el-table-column label="局"><template #default="{ row }">{{ row.party?.title }}</template></el-table-column>
      <el-table-column label="实付" width="90"><template #default="{ row }">{{ yuan(row.amount) }}</template></el-table-column>
      <el-table-column label="平台收入" width="90"><template #default="{ row }">{{ yuan(row.platformAmount) }}</template></el-table-column>
      <el-table-column label="状态" width="80"><template #default="{ row }">{{ STATUS[row.status] }}</template></el-table-column>
      <el-table-column label="支付时间" width="170"><template #default="{ row }">{{ dt(row.paidAt) }}</template></el-table-column>
      <el-table-column label="操作" width="80">
        <template #default="{ row }">
          <el-button v-if="session.can('orders:refund') && ['paid', 'completed'].includes(row.status)" link type="danger" @click="refund(row)">退款</el-button>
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

const STATUS: Record<string, string> = { pending: '待支付', paid: '已支付', cancelled: '已取消', refunded: '已退款', completed: '已完成' };
const keyword = ref('');
const status = ref('');
const list = ref<any[]>([]);
const total = ref(0);
async function load(page = 1) {
  const r = await get('/admin/orders', { page, keyword: keyword.value, status: status.value });
  list.value = r.list;
  total.value = r.total;
}
async function refund(row: any) {
  const { value } = await ElMessageBox.prompt(`给订单 ${row.orderNo} 全额退款 ${yuan(row.amount)}，请填写原因`, '退款', { inputPattern: /\S+/, inputErrorMessage: '请填写原因' });
  await post(`/admin/orders/${row.orderNo}/refund`, { reason: value });
  load();
}
onMounted(load);
</script>

<style scoped>
.bar { display: flex; gap: 8px; margin-bottom: 12px; }
</style>
