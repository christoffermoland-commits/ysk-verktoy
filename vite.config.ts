import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  // Full adresse til appen, f.eks. https://verktoy.example.no – settes i .env.production.
  // Delingstjenester (Facebook, Teams, Slack) krever full URL til og:image.
  const siteUrl = (loadEnv(mode, '.', 'SITE_').SITE_URL ?? '').replace(/\/$/, '')
  return {
  plugins: [
    {
      name: 'site-url',
      configResolved(config) {
        if (config.command === 'build' && !siteUrl) {
          config.logger.warn('\n⚠ SITE_URL er ikke satt i .env.production – og:image og og:url blir relative og vises ikke i lenkeforhåndsvisninger.\n')
        }
      },
      transformIndexHtml: (html: string) => html.replaceAll('__SITE_URL__', siteUrl),
    },
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'otl-logo-web.png'],
      manifest: {
        name: 'OTL Sjåførverktøy',
        short_name: 'OTL',
        description: 'Digitale verktøy for lærlinger i Yrkessjåførfaget – beregn vekt, lær begreper og forstå regelverket.',
        lang: 'nb',
        theme_color: '#09090b',
        background_color: '#09090b',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          {
            src: '/otl-pwa-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/otl-pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/otl-pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  server: {
    host: '127.0.0.1',
  },
  }
})
