import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' : le build fonctionne sous https://nuit-info.univ-brest.fr/~team4/
// En dev, /api est servi par `php -S localhost:8000` lancé à la racine du repo.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    proxy: { '/api': 'http://localhost:8000' },
  },
  test: {
    environment: 'node',
  },
})
