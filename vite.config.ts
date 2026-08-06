import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig(() => {
  const role = process.env.VITE_APP_ROLE || 'customer';

  let appName = 'Yummy Express';
  let shortName = 'Yummy App';
  let themeColor = '#1B4D3E'; // default green

  if (role === 'admin') {
    appName = 'Yummy Admin';
    shortName = 'Yummy Admin';
    themeColor = '#E11D48'; // red
  } else if (role === 'staff') {
    appName = 'Yummy Staff';
    shortName = 'Yummy Staff';
    themeColor = '#FFB300'; // gold
  }

  return {
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'masked-icon.svg'],
        manifest: {
          name: appName,
          short_name: shortName,
          description: '100% Pure Veg Cafe',
          theme_color: themeColor,
          background_color: '#F9FAFB',
          display: 'standalone',
          icons: [
            {
              src: 'pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png'
            },
            {
              src: 'pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png'
            },
            {
              src: 'pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable'
            }
          ]
        }
      })
    ],
  };
})
