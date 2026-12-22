import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [vue()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)), '@art': fileURLToPath(new URL('../app/src/static/art', import.meta.url)) } },
  build: { rollupOptions: { output: { manualChunks: { echarts: ['echarts'], 'element-plus': ['element-plus'] } } }, chunkSizeWarningLimit: 1500 },
  // 开发时把 /api 代理到本地后端；fs.allow 让后台能读到 app/ 里共用的字体和插画
  server: { port: 5174, fs: { allow: ['..'] }, proxy: { '/api': 'http://localhost:3000' } },
});
