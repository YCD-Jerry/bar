<template>
  <el-container class="layout">
    <el-aside width="200px" class="aside">
      <div class="logo">🍸 组局后台</div>
      <el-menu :default-active="route.path" router background-color="#15151e" text-color="#bbb" active-text-color="#f5b841">
        <el-menu-item v-for="r in menus" :key="r.path" :index="`/${r.path}`">{{ r.meta!.title }}</el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <span>{{ route.meta.title }}</span>
        <span>
          <el-tag>{{ session.me?.roleLabel }}</el-tag>
          <span class="name">{{ session.me?.nickname || session.me?.phone }}</span>
          <el-button link @click="logout">退出</el-button>
        </span>
      </el-header>
      <el-main><router-view /></el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { session } from '@/api/http';
import { menuRoutes } from '@/router';

const route = useRoute();
const router = useRouter();
// 菜单按当前管理员的权限过滤
const menus = computed(() => menuRoutes.filter((r) => session.can(r.meta!.perm as string)));
const logout = () => {
  session.logout();
  router.push('/login');
};
</script>

<style scoped>
.layout { height: 100%; }
.aside { background: #15151e; }
.logo { color: #f5b841; font-weight: 700; padding: 18px 20px; font-size: 18px; }
.el-menu { border-right: none; }
.header { display: flex; align-items: center; justify-content: space-between; background: #fff; border-bottom: 1px solid #eee; font-weight: 600; }
.name { margin: 0 12px; font-weight: 400; }
</style>
