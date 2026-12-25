<template>
  <div class="panel">
    <el-table :data="list" stripe>
      <el-table-column label="时间" width="130"><template #default="{ row }">{{ dt(row.createdAt) }}</template></el-table-column>
      <el-table-column prop="adminName" label="管理员" width="140" />
      <el-table-column label="做了什么" min-width="320"><template #default="{ row }"><b>{{ auditText(row.action, row.detail?.body) }}</b></template></el-table-column>
      <el-table-column prop="ip" label="IP" width="140" />
    </el-table>
    <el-pagination layout="total, prev, pager, next" :total="total" :page-size="20" @current-change="load" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { dt, get } from '@/api/http';
import { auditText } from '@/utils';

const list = ref<any[]>([]);
const total = ref(0);
async function load(page = 1) {
  const r = await get('/admin/audit-logs', { page });
  list.value = r.list;
  total.value = r.total;
}
onMounted(load);
</script>
