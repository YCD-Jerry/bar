<template>
  <div class="panel">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索订单号" clearable style="width: 260px" :prefix-icon="Search" @change="load(1)" />
      <el-select v-model="status" placeholder="全部状态" clearable style="width: 140px" @change="load(1)">
        <el-option v-for="(v, k) in ORDER_STATUS" :key="k" :label="v[0]" :value="k" />
      </el-select>
    </div>
    <el-table :data="list" stripe>
      <el-table-column prop="orderNo" label="订单号" width="236" />
      <el-table-column label="用户"><template #default="{ row }">{{ row.user?.nickname }} {{ row.user?.phone }}</template></el-table-column>
      <el-table-column label="局"><template #default="{ row }">{{ row.party?.title }}</template></el-table-column>
      <el-table-column label="实付" width="90"><template #default="{ row }"><span class="num">{{ yuan(row.amount) }}</span></template></el-table-column>
      <el-table-column label="平台收入" width="90"><template #default="{ row }"><span class="num earn">{{ yuan(row.platformAmount) }}</span></template></el-table-column>
      <el-table-column label="状态" width="100"><template #default="{ row }"><span class="badge" :data-hue="ORDER_STATUS[row.status][1]">{{ ORDER_STATUS[row.status][0] }}</span></template></el-table-column>
      <el-table-column label="到店" width="190">
        <template #default="{ row }">
          <span v-if="row.verifiedAt">{{ dt(row.verifiedAt) }} 接到</span>
          <span v-else-if="row.arrivedAt">{{ dt(row.arrivedAt) }} 到了，没接到</span>
          <span v-else-if="row.arriveAt">约 {{ dt(row.arriveAt) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="支付时间" width="170"><template #default="{ row }">{{ dt(row.paidAt) }}</template></el-table-column>
      <el-table-column label="操作" width="80">
        <template #default="{ row }">
          <el-button v-if="session.can('orders:refund') && ['paid', 'completed'].includes(row.status)" link type="danger" @click="refund(row)">退款</el-button>
          <el-tooltip v-if="session.can('orders:refund') && row.status === 'refunding'" :content="row.refundError || '等待支付渠道确认到账，系统会自动查询'">
            <el-button link type="primary" @click="retry(row)">重试</el-button>
          </el-tooltip>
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
import { ORDER_STATUS } from '@/utils';
import { Search } from '@element-plus/icons-vue';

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
async function retry(row: any) {
  await post(`/admin/orders/${row.orderNo}/refund/retry`);
  load();
}
onMounted(load);
</script>

<style scoped>
.earn { color: var(--blue); font-size: 16px; }
</style>
