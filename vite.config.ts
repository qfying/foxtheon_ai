import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path'; // 导入 path 模块

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // 定义 process.env 对象，使其在浏览器环境中可用
    'process.env': {},
  },
 
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000', 
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
      '/uploads': { // 新增代理配置
        target: 'http://localhost:3000', // 后端服务器地址
        changeOrigin: true,
      },
      
    },
  },
  resolve: {
    // 添加 resolve 配置
    alias: {
      '@': path.resolve(__dirname, './src'), // 将 @ 映射到 src 目录
    },
  },
});
