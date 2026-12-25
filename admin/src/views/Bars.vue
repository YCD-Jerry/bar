<template>
  <div class="panel">
    <div class="toolbar"><el-button type="primary" :icon="Plus" round @click="edit()">新增酒吧</el-button></div>
    <el-table :data="list" stripe>
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="name" label="名称" min-width="130" />
      <el-table-column prop="district" label="区" width="80" />
      <el-table-column prop="address" label="地址" min-width="130" />
      <el-table-column label="标签" min-width="130"><template #default="{ row }"><span v-for="t in row.tags || []" :key="t" class="badge" data-hue="gray" style="margin-right: 4px">{{ t }}</span></template></el-table-column>
      <el-table-column label="入驻" width="90"><template #default="{ row }"><span class="badge" :data-hue="row.partnered ? 'green' : 'gray'">{{ row.partnered ? '是' : '否' }}</span></template></el-table-column>
      <el-table-column label="上地图" width="90"><template #default="{ row }"><span class="badge" :data-hue="row.showOnMap ? 'blue' : 'gray'">{{ row.showOnMap ? '是' : '否' }}</span></template></el-table-column>
      <el-table-column label="操作" width="80" fixed="right"><template #default="{ row }"><el-button link type="primary" @click="edit(row)">编辑</el-button></template></el-table-column>
    </el-table>

    <el-dialog v-model="dlg" :title="form.id ? '编辑酒吧' : '新增酒吧'" width="560px">
      <el-form label-width="100px">
        <el-form-item label="名称"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="区"><el-select v-model="form.district"><el-option v-for="d in DISTRICTS" :key="d" :value="d" /></el-select></el-form-item>
        <el-form-item label="地址"><el-input v-model="form.address" /></el-form-item>
        <el-form-item label="纬度 / 经度">
          <el-input-number v-model="form.lat" :precision="6" :step="0.001" />
          <el-input-number v-model="form.lng" :precision="6" :step="0.001" style="margin-left: 8px" />
          <div class="tip">GCJ-02 坐标，可在腾讯地图坐标拾取器获取：lbs.qq.com/getPoint</div>
        </el-form-item>
        <el-form-item label="标签"><el-select v-model="form.tags" multiple allow-create filterable><el-option v-for="t in TAGS" :key="t" :value="t" /></el-select></el-form-item>
        <el-form-item label="人均(元)"><el-input-number v-model="avg" :min="0" /></el-form-item>
        <el-form-item label="营业时间"><el-input v-model="form.openHours" placeholder="20:00-02:00" /></el-form-item>
        <el-form-item label="封面图 URL"><el-input v-model="form.coverUrl" placeholder="上传到腾讯云 COS 后粘贴链接" /></el-form-item>
        <el-form-item label="介绍"><el-input v-model="form.description" type="textarea" /></el-form-item>
        <el-form-item label="已入驻"><el-switch v-model="form.partnered" /></el-form-item>
        <el-form-item label="显示在地图"><el-switch v-model="form.showOnMap" /></el-form-item>
      </el-form>
      <template #footer><el-button type="primary" @click="save">保存</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { get, post, put } from '@/api/http';
import { Plus } from '@element-plus/icons-vue';

const DISTRICTS = ['黄浦', '静安', '徐汇', '长宁', '浦东', '虹口', '杨浦', '普陀', '闵行'];
const TAGS = ['清吧', '夜店', 'Livehouse', '精酿', '威士忌', '露天'];
const list = ref<any[]>([]);
const dlg = ref(false);
const form = ref<any>({});
const avg = ref(0);

const load = async () => (list.value = await get('/admin/bars'));
function edit(row?: any) {
  form.value = row ? { ...row } : { name: '', district: '静安', address: '', lat: 31.2304, lng: 121.4737, tags: [], openHours: '', coverUrl: '', description: '', partnered: false, showOnMap: true };
  avg.value = (form.value.avgPrice ?? 0) / 100;
  dlg.value = true;
}
async function save() {
  const { id, createdAt, updatedAt, ...body } = form.value;
  body.avgPrice = Math.round(avg.value * 100);
  if (id) await put(`/admin/bars/${id}`, body);
  else await post('/admin/bars', body);
  dlg.value = false;
  load();
}
onMounted(load);
</script>

<style scoped>
.tip { color: var(--mute); font-size: 12px; width: 100%; }
</style>
