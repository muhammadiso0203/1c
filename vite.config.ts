import path from "path"
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      port: parseInt(env.VITE_PORT || '3000'),
      proxy: {
        '/api-1c': {
          // API_TARGET_URL — asosiy nom; VITE_API_TARGET_URL eski moslik uchun.
          // Hech biri yo'q bo'lsa dev server ishga tushmaydi (jim 404 dan ko'ra yaxshi).
          target: env.API_TARGET_URL || env.VITE_API_TARGET_URL,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api-1c/, ''),
          configure: (proxy) => {
            proxy.on('proxyRes', (proxyRes) => {
              delete proxyRes.headers['www-authenticate'];
            });
          },
        },
      },
    },
  }
})
