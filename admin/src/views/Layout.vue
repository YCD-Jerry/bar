<template>
  <div class="shell">
    <aside class="aside">
      <div class="logo">局序后台</div>
      <nav class="nav">
        <router-link v-for="r in menus" :key="r.path" :to="`/${r.path}`" class="item" active-class="on">
          <el-icon :size="18"><component :is="Icons[r.meta!.icon as keyof typeof Icons]" /></el-icon>
          <span>{{ r.meta!.title }}</span>
        </router-link>
      </nav>
      <label v-if="DEMO" class="try">
        <span>试用版，换个身份看看</span>
        <select :value="session.me?.adminRole" @change="actAs(($event.target as HTMLSelectElement).value)">
          <option v-for="[role, label] in ROLES" :key="role" :value="role">{{ label }}</option>
        </select>
      </label>
      <div class="me">
        <div class="avatar" :style="{ background: mate.bg }"><img :src="mate.src" alt="" /></div>
        <div class="who">
          <div class="name">{{ session.me?.nickname || session.me?.phone }}</div>
          <div class="role">{{ session.me?.roleLabel }}</div>
        </div>
        <el-tooltip content="退出登录"><button class="out" aria-label="退出登录" @click="logout"><el-icon><SwitchButton /></el-icon></button></el-tooltip>
      </div>
    </aside>

    <main class="main">
      <header class="head">
        <h1>{{ route.meta.title }}</h1>
        <span class="today">{{ today }}</span>
      </header>
      <router-view v-slot="{ Component }">
        <transition name="rise" mode="out-in"><component :is="Component" /></transition>
      </router-view>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as Icons from '@element-plus/icons-vue';
import { SwitchButton } from '@element-plus/icons-vue';
import { AdminMe, DEMO, get, session } from '@/api/http';
import { menuRoutes } from '@/router';
import { mateOf } from '@/mates';

const route = useRoute();
const router = useRouter();
const menus = computed(() => menuRoutes.filter((r) => session.can(r.meta!.perm as string)));
const logout = () => {
  session.logout();
  router.push('/login');
};
const ROLES = [['super', '超级管理员'], ['operator', '运营'], ['finance', '财务'], ['support', '客服']];
/** 试用版：换成另一个角色的管理员，菜单和按钮跟着变 */
const actAs = async (role: string) => {
  session.setToken(`demo:${role}`);
  session.me = await get<AdminMe>('/admin/me');
  router.push('/');
};
// 窄屏的菜单是横着滑的，换页后把当前这项滑出来
watch(() => route.path, () => nextTick(() => document.querySelector('.nav .on')?.scrollIntoView({ block: 'nearest', inline: 'center' })), { flush: 'post', immediate: true });
const mate = computed(() => mateOf(session.me?.id ?? 0));
const today = new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' });
</script>

<style scoped>
.shell { display: flex; height: 100%; }
.aside { width: 224px; flex-shrink: 0; display: flex; flex-direction: column; margin: 16px 0 16px 16px; padding: 26px 14px 14px; border-radius: 36px; background: var(--yellow); }
.logo { padding: 0 12px 24px; font-family: var(--font-display); font-size: 34px; font-weight: 700; line-height: 1.1; }
.nav { flex: 1; display: flex; flex-direction: column; gap: 4px; overflow-y: auto; }
.item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 999px; color: var(--ink); text-decoration: none; font-size: 15px; font-weight: 700; transition: background .15s; }
.item:hover { background: rgba(17, 17, 20, .08); }
.item.on { color: #fff; background: var(--ink); }
.item:focus-visible, .out:focus-visible { outline: 3px solid var(--blue); outline-offset: 2px; }
.try { margin-top: 12px; padding: 0 6px; font-size: 13px; font-weight: 700; }
.try select { width: 100%; height: 44px; margin-top: 6px; padding: 0 14px; border: 0; border-radius: 999px; background: #fff; color: var(--ink); font: inherit; font-size: 15px; cursor: pointer; }
.try select:focus-visible { outline: 3px solid var(--blue); outline-offset: 2px; }
.me { display: flex; align-items: center; gap: 10px; margin-top: 12px; padding: 10px; border-radius: 26px; background: #fff; }
.avatar { flex: none; width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; }
.avatar img { width: 34px; height: 34px; }
.who { flex: 1; min-width: 0; }
.name { font-size: 14px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.role { font-size: 12px; font-weight: 600; color: #6d6e79; }
.out { width: 34px; height: 34px; border-radius: 50%; border: 0; background: var(--paper); color: var(--ink); cursor: pointer; display: grid; place-items: center; }
.out:hover { background: var(--ink); color: #fff; }
.main { flex: 1; min-width: 0; overflow-y: auto; padding: 30px 32px 48px; }
.head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 22px; }
.head h1 { margin: 0; font-family: var(--font-display); font-size: 48px; font-weight: 700; line-height: 1.1; }
.today { font-weight: 700; color: #6d6e79; }
.rise-enter-active, .rise-leave-active { transition: opacity .16s, transform .16s; }
.rise-enter-from { opacity: 0; transform: translateY(8px); }
.rise-leave-to { opacity: 0; }
@media (max-width: 900px) {
  .shell { flex-direction: column; }
  .aside { width: auto; margin: 10px 10px 0; padding: 14px; border-radius: 28px; display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 10px; }
  .logo { padding: 0 0 0 8px; font-size: 26px; }
  .nav { grid-area: 2 / 1 / 3 / 4; min-width: 0; flex-direction: row; overflow-x: auto; scrollbar-width: none; }
  .item { flex: none; white-space: nowrap; }
  .try { margin: 0; padding: 0; } .try span { display: none; } .try select { margin: 0; }
  .me { margin: 0; padding: 4px; } .avatar, .who { display: none; } .out { width: 36px; height: 36px; }
  .main { padding: 20px 14px 40px; } .head { flex-wrap: wrap; } .head h1 { font-size: 36px; }
}
</style>
