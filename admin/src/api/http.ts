import { ElMessage } from 'element-plus';
import { reactive } from 'vue';

const BASE = (import.meta.env.VITE_API_BASE as string) || '/api';
/** 试用版：不连后端，数据来自 demo.ts */
export const DEMO = !!import.meta.env.VITE_DEMO;
const TOKEN = DEMO ? 'zuju_admin_demo' : 'zuju_admin_token';

export interface AdminMe {
  id: number;
  nickname: string;
  phone: string;
  adminRole: string;
  roleLabel: string;
  perms: string[];
}

export const session = reactive({
  token: localStorage.getItem(TOKEN) ?? '',
  me: null as AdminMe | null,
  can(perm: string) {
    return !!this.me?.perms.includes(perm);
  },
  setToken(t: string) {
    this.token = t;
    localStorage.setItem(TOKEN, t);
  },
  logout() {
    this.token = '';
    this.me = null;
    localStorage.removeItem(TOKEN);
  },
});

async function send(method: string, url: string, body?: unknown, query?: Record<string, unknown>): Promise<any> {
  if (import.meta.env.VITE_DEMO) return (await import('./demo')).demoRequest(method, url, session.token, body, query);
  const qs = query
    ? '?' + new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== '' && v !== null).map(([k, v]) => [k, String(v)])).toString()
    : '';
  const res = await fetch(BASE + url + qs, {
    method,
    headers: { 'Content-Type': 'application/json', ...(session.token ? { Authorization: `Bearer ${session.token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({ code: res.status, message: '请求失败' }));
  if (res.status === 401) {
    session.logout();
    location.hash = '#/login';
  }
  return json;
}
export async function api<T = any>(method: string, url: string, body?: unknown, query?: Record<string, unknown>): Promise<T> {
  const json = await send(method, url, body, query);
  if (json.code !== 0) {
    ElMessage.error(json.message ?? '请求失败');
    throw new Error(json.message);
  }
  return json.data as T;
}

export const get = <T = any>(url: string, query?: Record<string, unknown>) => api<T>('GET', url, undefined, query);
export const post = <T = any>(url: string, body?: unknown) => api<T>('POST', url, body ?? {});
export const put = <T = any>(url: string, body?: unknown) => api<T>('PUT', url, body ?? {});

export const yuan = (fen: number) => `¥${((fen ?? 0) / 100).toFixed(2)}`;
/** 上海时间，精确到分钟；不是今年的才带年份 */
export const dt = (s?: string | null) => {
  if (!s) return '-';
  const f = (iso: string | number, o: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleString('zh-CN', { hour12: false, timeZone: 'Asia/Shanghai', ...o });
  const year = f(s, { year: 'numeric' }) === f(Date.now(), { year: 'numeric' }) ? undefined : 'numeric';
  return f(s, { year, month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};
