<template>
  <div>
    <section class="panel">
      <div class="panel-title">任命管理员 <span class="en">APPOINT</span></div>
      <div class="bar">
        <el-input-number v-model="userId" :min="1" placeholder="用户 ID" controls-position="right" />
        <el-select v-model="role" style="width: 160px">
          <el-option v-for="r in roles" :key="r.role" :label="r.label" :value="r.role" />
        </el-select>
        <el-button type="primary" :disabled="!userId" @click="assign(userId!, role)">任命</el-button>
        <span class="tip">先让对方用手机号登录一次，再到「用户」页查到 ID</span>
      </div>
    </section>

    <section class="panel">
      <div class="panel-title">当前管理员 <span class="en">TEAM</span></div>
      <el-table :data="list">
        <el-table-column prop="id" label="用户ID" width="80" />
        <el-table-column prop="nickname" label="昵称" />
        <el-table-column prop="phone" label="手机号" />
        <el-table-column label="角色" width="180">
          <template #default="{ row }">
            <el-select :model-value="row.adminRole" size="small" :disabled="row.id === session.me?.id" @change="(v: string) => assign(row.id, v)">
              <el-option v-for="r in roles" :key="r.role" :label="r.label" :value="r.role" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="90">
          <template #default="{ row }"><el-button v-if="row.id !== session.me?.id" link type="danger" @click="assign(row.id, null)">撤销</el-button></template>
        </el-table-column>
      </el-table>
    </section>

    <section class="panel">
      <div class="panel-title">角色权限一览 <span class="en">PERMISSIONS</span></div>
      <el-table :data="permRows" size="small">
        <el-table-column prop="label" label="权限" width="200" />
        <el-table-column v-for="r in roles" :key="r.role" :label="r.label" align="center">
          <template #default="{ row }"><span v-if="r.perms.includes(row.perm)" class="dot" :data-hue="HUE[r.role]" /></template>
        </el-table-column>
      </el-table>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ElMessageBox } from 'element-plus';
import { get, put, session } from '@/api/http';

const PERM_LABEL: Record<string, string> = {
  'stats:view': '数据看板', 'users:view': '查看用户', 'users:manage': '封禁用户', 'bars:manage': '管理酒吧/地图',
  'organizers:review': '审核组局人', 'parties:manage': '管理局', 'orders:view': '查看订单', 'orders:refund': '退款',
  'after_sales:handle': '处理售后', 'admins:manage': '管理管理员', 'audit:view': '查看操作日志',
};
const HUE: Record<string, string> = { super: 'ink', operator: 'blue', finance: 'yellow', support: 'green' };
const roles = ref<Array<{ role: string; label: string; perms: string[] }>>([]);
const list = ref<any[]>([]);
const userId = ref<number>();
const role = ref('support');
const permRows = computed(() => Object.entries(PERM_LABEL).map(([perm, label]) => ({ perm, label })));

async function load() {
  [roles.value, list.value] = await Promise.all([get('/admin/roles'), get('/admin/admins')]);
}
async function assign(id: number, r: string | null) {
  if (!r) await ElMessageBox.confirm('撤销后该账号立即失去后台权限，确定？');
  await put(`/admin/admins/${id}`, { adminRole: r });
  userId.value = undefined;
  load();
}
onMounted(load);
</script>

<style scoped>
.dot { display: inline-block; width: 14px; height: 14px; border-radius: 50%; background: var(--hue);  }
.bar { display: flex; gap: 8px; align-items: center; }
.tip { color: var(--mute); font-size: 12px; }
</style>
