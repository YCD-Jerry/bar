import { reactive } from 'vue';
import { api } from '@/api';
import { tokenStore } from '@/api/request';
import type { User } from '@/api/types';

/** 极简全局状态（不引 pinia，后续需要可替换） */
export const userStore = reactive({
  user: null as User | null,
  get loggedIn() {
    return !!tokenStore.get();
  },
  async load() {
    if (!tokenStore.get()) return null;
    this.user = await api.me().catch(() => null);
    return this.user;
  },
  async setToken(token: string) {
    tokenStore.set(token);
    await this.load();
  },
  logout() {
    tokenStore.clear();
    this.user = null;
  },
});

/** 需要登录的操作前调用，未登录跳转登录页 */
export function requireLogin(): boolean {
  if (tokenStore.get()) return true;
  uni.navigateTo({ url: '/pages/login/login' });
  return false;
}
