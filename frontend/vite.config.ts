import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Bu ayar, tarayıcıda eksik olan 'Buffer' ve 'Global' nesnelerini tamamlar
    // Stellar kütüphanelerinin çalışması için ZORUNLUDUR.
    nodePolyfills({
      globals: {
        Buffer: true, 
        global: true,
        process: true,
      },
    }),
  ],
  server: {
    host: true,
    port: 5173,
  }
})