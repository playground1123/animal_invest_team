import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 개발 모드(npm run dev)에서는 API 요청을 server.js(4747)로 넘깁니다.
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { proxy: { '/api': 'http://127.0.0.1:4747' } },
});
