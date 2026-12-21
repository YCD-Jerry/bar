import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [vue()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // 开发时把 /api 代理到本地后端
  build: { rollupOptions: { output: { manualChunks: { echarts: ['echarts'], 'element-plus': ['element-plus'] } } }, chunkSizeWarningLimit: 1500 },
  server: { port: 5174, proxy: { '/api': 'http://localhost:3000' } },
});
