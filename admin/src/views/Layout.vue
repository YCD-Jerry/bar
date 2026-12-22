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
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as Icons from '@element-plus/icons-vue';
import { SwitchButton } from '@element-plus/icons-vue';
import { session } from '@/api/http';
import { menuRoutes } from '@/router';
import { mateOf } from '@/mates';

const route = useRoute();
const router = useRouter();
const menus = computed(() => menuRoutes.filter((r) => session.can(r.meta!.perm as string)));
const logout = () => {
  session.logout();
  router.push('/login');
};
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
@media (max-width: 900px) { .shell { flex-direction: column; } .aside { width: auto; margin: 10px 10px 0; padding: 14px; } .logo { padding: 0 8px 10px; font-size: 26px; } .nav { flex-direction: row; } .item { white-space: nowrap; } .main { padding: 20px 14px 40px; } }
</style>
