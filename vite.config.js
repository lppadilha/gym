import {defineConfig} from 'vite'
import {VitePWA} from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [VitePWA({
    injectRegister: null,
    registerType: 'prompt',
    manifest: {
      name: 'Ritmo • Treinos', short_name: 'Ritmo', lang: 'pt-BR',
      id: '/', scope: '/', description: 'Treinos, séries e progressão de cargas.',
      theme_color: '#e4e7e9', background_color: '#e4e7e9',
      display: 'standalone', start_url: '/',
      icons: [
        ...[192,512].map(n => ({src: '/icon-'+n+'.png', sizes: n+'x'+n, type:'image/png'})),
        {src:'/icon-512.png', sizes:'512x512', type:'image/png', purpose:'maskable'}
      ]
    },
    workbox: {cleanupOutdatedCaches:true, navigateFallback:'/index.html',globPatterns:['**/*.{js,css,html,png,woff2,webmanifest}']}
  })]
})
