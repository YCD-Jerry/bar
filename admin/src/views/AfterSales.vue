<template>
  <div class="panel">
    <div class="toolbar"><el-radio-group v-model="status" @change="load">
      <el-radio-button value="open">待处理</el-radio-button>
      <el-radio-button value="resolved">已解决</el-radio-button>
      <el-radio-button value="rejected">已驳回</el-radio-button>
    </el-radio-group></div>
    <el-table :data="list" stripe>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column label="类型" width="110"><template #default="{ row }"><span class="badge" data-hue="red">{{ CAT[row.category] ?? row.category }}</span></template></el-table-column>
      <el-table-column prop="content" label="描述" min-width="130" />
      <el-table-column label="客人和局" min-width="150"><template #default="{ row }"><b>{{ row.order?.user?.nickname ?? `订单 ${row.orderId}` }}</b><div class="tip0">{{ row.order?.party?.bar?.name }}，{{ row.order?.party?.title }}</div></template></el-table-column>
      <el-table-column label="提交时间" width="130"><template #default="{ row }">{{ dt(row.createdAt) }}</template></el-table-column>
      <el-table-column prop="resolution" label="处理结果" min-width="130" />
      <el-table-column label="操作" width="80" fixed="right"><template #default="{ row }"><el-button v-if="row.status === 'open'" link type="primary" @click="handle(row)">处理</el-button></template></el-table-column>
    </el-table>

    <el-dialog v-model="dlg" title="处理售后" width="560px">
      <template v-if="cur">
        <p class="say">{{ cur.content }}</p>
        <el-descriptions v-if="cur.order" :column="1" border class="facts">
          <el-descriptions-item label="客人">{{ cur.order.user?.nickname }} {{ cur.order.user?.phone }}</el-descriptions-item>
          <el-descriptions-item label="局">{{ cur.order.party?.bar?.name }}，{{ cur.order.party?.title }}</el-descriptions-item>
          <el-descriptions-item label="局头">{{ cur.order.party?.organizer?.realName }} {{ cur.order.party?.organizer?.user?.phone }}</el-descriptions-item>
          <el-descriptions-item label="订单">{{ cur.order.orderNo }}，实付 {{ yuan(cur.order.amount) }}，{{ ORDER_STATUS[cur.order.status]?.[0] }}</el-descriptions-item>
          <el-descriptions-item label="约好到店">{{ dt(cur.order.arriveAt) }}</el-descriptions-item>
          <el-descriptions-item label="客人说到了">{{ cur.order.arrivedAt ? dt(cur.order.arrivedAt) : '没点过' }}</el-descriptions-item>
          <el-descriptions-item label="局头接到了">{{ cur.order.verifiedAt ? dt(cur.order.verifiedAt) : '没有核验' }}</el-descriptions-item>
        </el-descriptions>
      </template>
      <el-form label-width="80px">
        <el-form-item label="结果"><el-radio-group v-model="form.status"><el-radio value="resolved">解决</el-radio><el-radio value="rejected">驳回</el-radio></el-radio-group></el-form-item>
        <el-form-item label="说明"><el-input v-model="form.resolution" type="textarea" /></el-form-item>
        <el-form-item label="全额退款">
          <el-switch v-model="form.refund" :disabled="!canRefund" />
          <span class="tip" v-if="!canRefund">{{ session.can('orders:refund') ? '这笔订单现在不能退' : '需财务或超级管理员' }}</span>
        </el-form-item>
      </el-form>
      <template #footer><el-button type="primary" :disabled="!form.resolution" @click="submit">提交</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { dt, get, put, session, yuan } from '@/api/http';
import { ORDER_STATUS } from '@/utils';

const CAT: Record<string, string> = { no_seat: '到场无座', not_as_described: '货不对板', overcharge: '乱加价', other: '其他' };
const status = ref('open');
const list = ref<any[]>([]);
const dlg = ref(false);
const form = ref<any>({});
const cur = ref<any>(null);
const canRefund = computed(() => session.can('orders:refund') && ['paid', 'completed'].includes(cur.value?.order?.status));
const load = async () => (list.value = await get('/admin/after-sales', { status: status.value }));
function handle(row: any) {
  cur.value = row;
  form.value = { status: 'resolved', resolution: '', refund: false };
  dlg.value = true;
}
async function submit() {
  await put(`/admin/after-sales/${cur.value.id}`, form.value);
  dlg.value = false;
  load();
}
onMounted(load);
</script>

<style scoped>
.tip0 { color: var(--ink-2); font-size: 13px; }
.say { margin: 0 0 16px; font-size: 18px; font-weight: 700; line-height: 1.5; }
.facts { margin-bottom: 20px; }
.tip { color: var(--mute); font-size: 12px; margin-left: 8px; }
</style>
