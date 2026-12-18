import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { pwaPrecachePlugin } from '../scripts/vite-pwa-plugin.mjs'

export default defineConfig({
  plugins: [react(), pwaPrecachePlugin()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
})
