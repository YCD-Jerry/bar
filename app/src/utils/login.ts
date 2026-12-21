import { api } from '@/api';
import { userStore } from '@/store/user';

/** 小程序一键登录（wx.login → code → 后端换 openid） */
export function wechatLogin(): Promise<void> {
  return new Promise((resolve, reject) => {
    uni.login({
      provider: 'weixin',
      success: async ({ code }) => {
        try {
          const { token } = await api.wechatLogin(code);
          await userStore.setToken(token);
          resolve();
        } catch (e) {
          reject(e);
        }
      },
      fail: reject,
    });
  });
}
