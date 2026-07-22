import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-icon.png', 'ms-icon-150x150.png'],
      manifest: {
        name: 'Items Finder',
        short_name: 'ItemsFinder',
        description: 'Search, add, edit, and organize your items seamlessly.',
        theme_color: '#0f172a',
        background_color: '#0f172a',
        display: 'standalone',
        icons: [
          {
            src: 'android-icon-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'android-icon-144x144.png',
            sizes: '144x144',
            type: 'image/png'
          },
          {
            src: 'ms-icon-150x150.png',
            sizes: '150x150',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ]
})