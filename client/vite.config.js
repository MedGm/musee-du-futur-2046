import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' : le build fonctionne sous https://nuit-info.univ-brest.fr/~team4/
// En dev, /api est servi par `php -S localhost:8000` lancé à la racine du repo.
export default defineConfig({
  base: './',
  // HashRouter : pas de repli vers index.html pour les adresses inconnues. En local comme sur Apache, /llms.txt ou
  // /.well-known/… absents répondent 404 (et non la page d'accueil, que Lighthouse lirait comme un fichier invalide).
  appType: 'mpa',
  plugins: [react()],
  server: {
    proxy: { '/api': 'http://localhost:8000' },
  },
  test: {
    environment: 'node',
  },
})
