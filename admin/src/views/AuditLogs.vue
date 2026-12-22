<template>
  <div class="panel">
    <el-table :data="list" stripe>
      <el-table-column label="时间" width="170"><template #default="{ row }">{{ dt(row.createdAt) }}</template></el-table-column>
      <el-table-column prop="adminName" label="管理员" width="140" />
      <el-table-column label="操作" width="340"><template #default="{ row }"><span class="badge" :data-hue="row.action.startsWith('POST') ? 'yellow' : 'blue'">{{ row.action.split(' ')[0] }}</span> <span class="path">{{ row.action.split(' ')[1] }}</span></template></el-table-column>
      <el-table-column label="内容"><template #default="{ row }"><code class="code">{{ JSON.stringify(row.detail?.body ?? {}) }}</code></template></el-table-column>
      <el-table-column prop="ip" label="IP" width="140" />
    </el-table>
    <el-pagination layout="total, prev, pager, next" :total="total" :page-size="20" @current-change="load" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { dt, get } from '@/api/http';

const list = ref<any[]>([]);
const total = ref(0);
async function load(page = 1) {
  const r = await get('/admin/audit-logs', { page });
  list.value = r.list;
  total.value = r.total;
}
onMounted(load);
</script>

<style scoped>
.code { color: var(--purple); font-size: 12px; }
.path { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 12px; }
</style>
