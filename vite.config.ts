import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // The API has no CORS policy, so /api is proxied to keep requests same-origin.
  const proxy = { '/api': { target: env.API_PROXY_TARGET || 'http://localhost:5027', changeOrigin: true, secure: false } }
  return {
    plugins: [react(), tailwindcss()],
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 4173, proxy },
  }
})
