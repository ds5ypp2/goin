import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // 프론트에서 fetch("/api/...") 하면 개발 서버가 백엔드(server 폴더, 4000번)로 대신 전달
    // → 주소가 같은 것처럼 보이므로 CORS 설정이 필요 없음
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
})
