import { t, tServer } from '@/utils/i18n';
import { say } from '@/utils/screen';
import { demoRequest } from './demo';

/**
 * 统一请求封装：基于 uni.request，小程序 / APP / H5 通用。
 * 后端统一返回 { code: 0, data, message }，code 非 0 视为失败并 toast。
 */
const BASE = import.meta.env.VITE_API_BASE as string;
const TOKEN_KEY = 'zuju_token';

export const tokenStore = {
  get: () => uni.getStorageSync(TOKEN_KEY) as string,
  set: (t: string) => uni.setStorageSync(TOKEN_KEY, t),
  clear: () => uni.removeStorageSync(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(public code: number, message: string) {
    super(message);
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

export function request<T = any>(method: Method, url: string, data?: Record<string, any>, opts: { silent?: boolean } = {}): Promise<T> {
  if (import.meta.env.VITE_DEMO) {
    // 演示版：不连后端
    return demoRequest(method, url, data).catch((e: Error) => {
      say(tServer(e.message), { art: 'mate-peanut' });
      throw e;
    }) as Promise<T>;
  }
  return new Promise((resolve, reject) => {
    const token = tokenStore.get();
    uni.request({
      url: BASE + url,
      method,
      data,
      header: token ? { Authorization: `Bearer ${token}` } : {},
      success: (res) => {
        const body = res.data as { code: number; data: T; message: string };
        if (res.statusCode === 401) {
          tokenStore.clear();
          uni.navigateTo({ url: '/pages/login/login' });
          return reject(new ApiError(401, body?.message ?? '请先登录'));
        }
        if (body && body.code === 0) return resolve(body.data);
        const err = new ApiError(body?.code ?? res.statusCode, body?.message ?? '请求失败');
        if (!opts.silent) say(tServer(err.message), { art: 'mate-peanut' });
        reject(err);
      },
      fail: (e) => {
        if (!opts.silent) say(t('网断了'), { note: t('换个有信号的地方再试'), art: 'mate-peanut' });
        reject(new ApiError(-1, e.errMsg));
      },
    });
  });
}

export const http = {
  get: <T = any>(url: string, data?: Record<string, any>) => request<T>('GET', url, data),
  post: <T = any>(url: string, data?: Record<string, any>) => request<T>('POST', url, data),
  put: <T = any>(url: string, data?: Record<string, any>) => request<T>('PUT', url, data),
};
