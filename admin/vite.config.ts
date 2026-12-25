import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

/** 试用版（npm run build:demo）的网页标题和说明 */
const demoHead = {
  name: 'demo-head',
  transformIndexHtml: (html: string) => html.replace(/<title>.*?<\/title>/, '<title>局序后台试用版</title>\n    <meta name="claude:search" content="局序管理后台试用版，全部是示例数据：数据看板、用户、组局人审核、酒吧点位、局管理、订单退款、售后工单、管理员权限、操作日志。可以换四种管理员身份，随便点，刷新就复原。">'),
};

export default defineConfig(({ mode }) => ({
  plugins: [vue(), mode === 'demo' && demoHead],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)), '@art': fileURLToPath(new URL('../app/src/static/art', import.meta.url)) } },
  build: { rollupOptions: { output: { manualChunks: { echarts: ['echarts'], 'element-plus': ['element-plus'] } } }, chunkSizeWarningLimit: 1500 },
  // 开发时把 /api 代理到本地后端；fs.allow 让后台能读到 app/ 里共用的字体和插画
  server: { port: 5174, fs: { allow: ['..'] }, proxy: { '/api': 'http://localhost:3000' } },
}));
