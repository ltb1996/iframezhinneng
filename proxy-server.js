import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';

const app = express();

// 禁用 Express 默认的安全响应头
app.disable('x-powered-by');
app.disable('etag');

// 全局中间件：强制移除所有安全响应头
app.use((req, res, next) => {
  // 保存原始的 setHeader 和 writeHead 方法
  const originalSetHeader = res.setHeader.bind(res);
  const originalWriteHead = res.writeHead.bind(res);
  
  // 重写 setHeader 方法，阻止设置安全响应头
  res.setHeader = function(name, value) {
    const lowerName = name.toLowerCase();
    if (lowerName === 'x-frame-options' || 
        lowerName === 'content-security-policy' ||
        lowerName === 'x-content-security-policy') {
      console.log(`🚫 已阻止设置响应头: ${name}`);
      return res;
    }
    return originalSetHeader(name, value);
  };
  
  // 重写 writeHead 方法
  res.writeHead = function(statusCode, headers) {
    if (headers) {
      delete headers['X-Frame-Options'];
      delete headers['x-frame-options'];
      delete headers['Content-Security-Policy'];
      delete headers['content-security-policy'];
    }
    return originalWriteHead(statusCode, headers);
  };
  
  next();
});

// 添加 CORS 支持
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// 代理所有请求到目标服务器
app.use('/', createProxyMiddleware({
  target: 'http://139.155.247.134:3001',
  changeOrigin: true,
  ws: true, // 支持 WebSocket
  onProxyRes: (proxyRes, req, res) => {
    // 移除目标服务器返回的所有阻止 iframe 的响应头
    delete proxyRes.headers['x-frame-options'];
    delete proxyRes.headers['content-security-policy'];
    delete proxyRes.headers['x-content-security-policy'];
    delete proxyRes.headers['x-content-type-options'];
    delete proxyRes.headers['x-xss-protection'];
    
    console.log(`📥 ${req.method} ${req.url} - ${proxyRes.statusCode}`);
  },
  onProxyReq: (proxyReq, req, res) => {
    console.log(`📤 ${req.method} ${req.url}`);
  },
  onError: (err, req, res) => {
    console.error('❌ 代理错误:', err.message);
    if (!res.headersSent) {
      res.status(500).send('代理服务器错误: ' + err.message);
    }
  }
}));

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ 代理服务器运行在 http://localhost:${PORT}`);
  console.log(`🎯 目标服务器: http://139.155.247.134:3001`);
  console.log(`📝 访问 http://localhost:5173 查看应用`);
});

