<template>
  <div class="shell">
    <aside class="aside">
      <div class="brand">
        <div class="logo">组局</div>
        <div class="logo-sub">ADMIN</div>
      </div>
      <nav class="nav">
        <router-link v-for="r in menus" :key="r.path" :to="`/${r.path}`" class="item" active-class="on">
          <el-icon :size="18"><component :is="Icons[r.meta!.icon as keyof typeof Icons]" /></el-icon>
          <span>{{ r.meta!.title }}</span>
        </router-link>
      </nav>
      <div class="me">
        <div class="avatar">{{ (session.me?.nickname || '管')[0] }}</div>
        <div class="who">
          <div class="name">{{ session.me?.nickname || session.me?.phone }}</div>
          <div class="role">{{ session.me?.roleLabel }}</div>
        </div>
        <el-tooltip content="退出登录"><button class="out" @click="logout"><el-icon><SwitchButton /></el-icon></button></el-tooltip>
      </div>
    </aside>

    <main class="main">
      <header class="head">
        <div>
          <div class="en">{{ route.meta.en }}</div>
          <h1>{{ route.meta.title }}</h1>
        </div>
        <div class="today">
          <span class="num day">{{ day }}</span>
          <span class="wk">{{ week }}</span>
        </div>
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

const route = useRoute();
const router = useRouter();
const menus = computed(() => menuRoutes.filter((r) => session.can(r.meta!.perm as string)));
const logout = () => {
  session.logout();
  router.push('/login');
};
const d = new Date();
const day = `${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
</script>

<style scoped>
.shell { display: flex; height: 100%; }

.aside { width: 232px; flex-shrink: 0; display: flex; flex-direction: column; padding: 26px 16px 18px; background: var(--ink); color: #fff; }
.brand { display: flex; align-items: flex-end; gap: 8px; padding: 0 10px 30px; }
.logo { font-family: var(--font-display); font-size: 40px; font-weight: 900; line-height: 1; letter-spacing: -.02em; }
.logo-sub { font-family: var(--font-label); font-size: 11px; background: var(--yellow); color: var(--ink); padding: 3px 8px; border-radius: 999px; margin-bottom: 4px; }

.nav { flex: 1; display: flex; flex-direction: column; gap: 6px; overflow-y: auto; }
.item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 999px; color: #b4b4bf;
  text-decoration: none; font-size: 15px; font-weight: 800; transition: background .15s, color .15s, transform .15s; }
.item:hover { color: #fff; background: #23232b; }
.item.on { color: var(--ink); background: var(--yellow); transform: translateX(4px); }

.me { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 18px; background: #1b1b22; }
.avatar { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; font-weight: 900; font-size: 16px; background: var(--pink); color: var(--ink); }
.who { flex: 1; min-width: 0; }
.name { font-size: 13px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.role { font-size: 12px; color: var(--yellow); margin-top: 2px; }
.out { width: 32px; height: 32px; border-radius: 50%; border: 0; background: #2a2a33; color: #fff; cursor: pointer; display: grid; place-items: center; }
.out:hover { background: var(--red); }

.main { flex: 1; min-width: 0; overflow-y: auto; padding: 30px 36px 48px; }
.head { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 26px; }
.head .en { font-family: var(--font-label); font-size: 12px; letter-spacing: .14em; color: var(--blue); }
.head h1 { margin: 6px 0 0; font-family: var(--font-display); font-size: 40px; font-weight: 900; letter-spacing: -.01em; line-height: 1.05; }
.today { display: flex; align-items: baseline; gap: 8px; }
.day { font-size: 40px; line-height: 1; }
.wk { font-weight: 800; color: var(--mute); }

.rise-enter-active, .rise-leave-active { transition: opacity .16s, transform .16s; }
.rise-enter-from { opacity: 0; transform: translateY(8px); }
.rise-leave-to { opacity: 0; }
</style>
