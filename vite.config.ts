import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// En développement, les appels /api partent vers la passerelle du backend.
const passerelle = process.env.PASSERELLE_URL ?? 'http://localhost:8080';

// Vercel doit appeler la passerelle publique en HTTPS.
if (process.env.VERCEL) {
  let adresse: URL | undefined;
  try {
    adresse = new URL(process.env.VITE_API_URL ?? '');
  } catch {
    // Le message ci-dessous indique le format attendu.
  }
  if (!adresse || adresse.protocol !== 'https:' || adresse.username || adresse.password
    || adresse.pathname !== '/' || adresse.search || adresse.hash
    || /^(localhost|127\.|\[::1\])/i.test(adresse.hostname)) {
    throw new Error('VITE_API_URL doit être une adresse HTTPS publique de la passerelle, sans /api.');
  }
}

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo-csu.png'],
      manifest: {
        name: 'SEN-CSU – Suivi des cartes',
        short_name: 'Cartes CSU',
        description: 'Suivi des cartes, réclamations et enrôlements SEN-CSU',
        lang: 'fr',
        display: 'standalone',
        start_url: '/',
        background_color: '#ffffff',
        theme_color: '#0b4627',
        icons: [
          { src: '/icone-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      // Les données ne sont jamais mises en cache : seul l'écran l'est. Les enrôlements
      // saisis hors connexion vivent dans IndexedDB (src/lib/horsLigne.ts).
      workbox: {
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        globPatterns: ['**/*.{js,css,html,png,woff2}'],
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: passerelle,
        changeOrigin: true,
        // Même origine pour le navigateur : sans cet en-tête, le CORS de la passerelle ne s'applique pas.
        configure: (proxy) => proxy.on('proxyReq', (requete) => requete.removeHeader('origin')),
      },
    },
  },
});
