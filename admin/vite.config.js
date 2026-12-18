import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { pwaPrecachePlugin } from '../scripts/vite-pwa-plugin.mjs'

export default defineConfig({
  plugins: [react(), pwaPrecachePlugin()],
  // The production admin bundle is mounted by Express at /admin.
  base: '/admin/',
  server: {
    port: 3001,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
})
