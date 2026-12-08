/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // 127.0.0.1 explícito: no macOS "localhost" pode ficar só em IPv6 e o regresso do login falha.
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  // O codificador WebP em WASM (fotografias no Safari) carrega o .wasm pelo seu próprio URL.
  optimizeDeps: { exclude: ['@jsquash/webp'] },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      pwaAssets: { disabled: false, config: true },
      manifest: {
        id: '/',
        name: 'Cá por Casa',
        short_name: 'Cá por Casa',
        description: 'A casa e a família, num só sítio.',
        lang: 'pt-PT',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F4F6F1',
        theme_color: '#F4F6F1',
        categories: ['lifestyle', 'productivity'],
        // Partilhar do telemóvel para a app (secções 7.4 e 7.7): abre /partilhar?title&text&url.
        share_target: {
          action: '/partilhar',
          method: 'GET',
          params: { title: 'title', text: 'text', url: 'url' },
        },
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/auth\//, /^\/privacidade/],
        cleanupOutdatedCaches: true,
        // Notificações Web Push (secção 9): handlers de push e notificationclick.
        importScripts: ['/push-sw.js'],
      },
      devOptions: { enabled: false },
    }),
  ],
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'supabase/functions/**/*.test.ts'],
    env: { TZ: 'Europe/Lisbon' },
  },
})
