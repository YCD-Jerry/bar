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
      <el-table-column prop="content" label="描述" />
      <el-table-column prop="orderId" label="订单ID" width="80" />
      <el-table-column label="提交时间" width="170"><template #default="{ row }">{{ dt(row.createdAt) }}</template></el-table-column>
      <el-table-column prop="resolution" label="处理结果" />
      <el-table-column label="操作" width="80"><template #default="{ row }"><el-button v-if="row.status === 'open'" link type="primary" @click="handle(row)">处理</el-button></template></el-table-column>
    </el-table>

    <el-dialog v-model="dlg" title="处理售后" width="480px">
      <el-form label-width="80px">
        <el-form-item label="结果"><el-radio-group v-model="form.status"><el-radio value="resolved">解决</el-radio><el-radio value="rejected">驳回</el-radio></el-radio-group></el-form-item>
        <el-form-item label="说明"><el-input v-model="form.resolution" type="textarea" /></el-form-item>
        <el-form-item label="全额退款">
          <el-switch v-model="form.refund" :disabled="!session.can('orders:refund')" />
          <span class="tip" v-if="!session.can('orders:refund')">需财务或超级管理员</span>
        </el-form-item>
      </el-form>
      <template #footer><el-button type="primary" :disabled="!form.resolution" @click="submit">提交</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { dt, get, put, session } from '@/api/http';

const CAT: Record<string, string> = { no_seat: '到场无座', not_as_described: '货不对板', overcharge: '乱加价', other: '其他' };
const status = ref('open');
const list = ref<any[]>([]);
const dlg = ref(false);
const form = ref<any>({});
let cur: any = null;
const load = async () => (list.value = await get('/admin/after-sales', { status: status.value }));
function handle(row: any) {
  cur = row;
  form.value = { status: 'resolved', resolution: '', refund: false };
  dlg.value = true;
}
async function submit() {
  await put(`/admin/after-sales/${cur.id}`, form.value);
  dlg.value = false;
  load();
}
onMounted(load);
</script>

<style scoped>
.tip { color: var(--mute); font-size: 12px; margin-left: 8px; }
</style>
