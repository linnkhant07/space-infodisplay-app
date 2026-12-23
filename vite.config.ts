import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // same /api/apod route as public/_redirects on Netlify, for `npm run dev`
    proxy: {
      '/api/apod': {
        target: 'https://science.nasa.gov',
        changeOrigin: true,
        rewrite: () => '/wp-json/wp/v2/apod-basic?per_page=1',
      },
    },
  },
})
