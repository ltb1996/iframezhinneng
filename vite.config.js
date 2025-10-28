import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      // 代理整个目标网站（除了 src 和 node_modules 等本地资源）
      '/proxy': {
        target: 'http://139.155.247.134:3001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/proxy/, ''),
        configure: (proxy, options) => {
          proxy.on('proxyRes', (proxyRes, req, res) => {
            // 移除阻止 iframe 嵌入的安全响应头
            delete proxyRes.headers['x-frame-options'];
            delete proxyRes.headers['content-security-policy'];
          });
          // 拦截请求，修改 HTML 中的资源路径
          proxy.on('proxyReq', (proxyReq, req, res) => {
            // 可以在这里添加自定义请求头
          });
        }
      }
    }
  }
})