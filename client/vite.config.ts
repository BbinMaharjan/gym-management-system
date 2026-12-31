import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = env.VITE_DEV_PROXY_TARGET || 'http://localhost:5000'
  // On Vercel Services the admin panel is mounted under /admin; self-hosted
  // builds stay at the domain root unless VITE_BASE_PATH overrides it.
  const rawBase = env.VITE_BASE_PATH || (process.env.VERCEL ? '/admin/' : '/')
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`

  return {
    base,
    plugins: [react(), tailwindcss()],
    server: {
      port: 3000,
      strictPort: true,
      proxy: {
        '/api': proxyTarget,
        '/uploads': proxyTarget,
      },
    },
    preview: {
      port: 3000,
    },
    build: {
      target: 'es2020',
      sourcemap: false,
      chunkSizeWarningLimit: 1000,
    },
  }
})
