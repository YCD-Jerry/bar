<template>
  <div class="panel">
    <div class="toolbar">
      <el-radio-group v-model="status" @change="load(1)">
        <el-radio-button value="">全部</el-radio-button>
        <el-radio-button v-for="(v, k) in PARTY_STATUS" :key="k" :value="k">{{ v[0] }}</el-radio-button>
      </el-radio-group>
    </div>
    <el-table :data="list" stripe>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="title" label="标题" min-width="130" />
      <el-table-column label="酒吧" min-width="130"><template #default="{ row }">{{ row.bar?.name }}</template></el-table-column>
      <el-table-column label="组局人" width="90"><template #default="{ row }">{{ row.organizer?.realName }}</template></el-table-column>
      <el-table-column label="开场" width="130"><template #default="{ row }">{{ dt(row.startAt) }}</template></el-table-column>
      <el-table-column label="付款 / 占座 / 上限" width="150"><template #default="{ row }"><span class="num seats"><b>{{ row.paidCount }}</b> / {{ row.joinedCount }} / {{ row.maxPeople }}</span></template></el-table-column>
      <el-table-column label="卡座成本" width="100"><template #default="{ row }">{{ yuan(row.tableCost) }}</template></el-table-column>
      <el-table-column label="状态" width="100"><template #default="{ row }"><span class="badge" :data-hue="PARTY_STATUS[row.status][1]">{{ PARTY_STATUS[row.status][0] }}</span></template></el-table-column>
      <el-table-column label="操作" width="100" fixed="right">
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
import { PARTY_STATUS } from '@/utils';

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

<style scoped>
.seats { font-size: 16px; color: var(--mute); }
.seats b { color: var(--green); font-size: 18px; }
</style>
