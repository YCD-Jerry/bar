<template>
  <div class="panel">
    <div class="toolbar"><el-radio-group v-model="status" @change="load">
      <el-radio-button value="pending">待审核</el-radio-button>
      <el-radio-button value="approved">已通过</el-radio-button>
      <el-radio-button value="rejected">已拒绝</el-radio-button>
    </el-radio-group></div>
    <el-table :data="list" stripe>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="realName" label="姓名" min-width="130" />
      <el-table-column label="手机号" min-width="130"><template #default="{ row }">{{ row.user?.phone }}</template></el-table-column>
      <el-table-column prop="wechatId" label="微信号" min-width="130" />
      <el-table-column label="所属酒吧" min-width="130"><template #default="{ row }">{{ row.bar?.name }}</template></el-table-column>
      <el-table-column label="申请时间" width="130"><template #default="{ row }">{{ dt(row.createdAt) }}</template></el-table-column>
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.status !== 'approved'" link type="success" @click="review(row, true)">通过</el-button>
          <el-button v-if="row.status !== 'rejected'" link type="danger" @click="review(row, false)">{{ row.status === 'approved' ? '取消资格' : '拒绝' }}</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { dt, get, put } from '@/api/http';

const status = ref('pending');
const list = ref<any[]>([]);
const load = async () => (list.value = await get('/admin/organizers', { status: status.value }));
async function review(row: any, approve: boolean) {
  await put(`/admin/organizers/${row.id}`, { approve });
  load();
}
onMounted(load);
</script>
