import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// base './' makes the built site use relative asset paths, so it works at
// https://islamtahsinul.github.io/Engine-project/ (GitHub Pages), at the
// site root, or from any other sub-folder without changes.
export default defineConfig({
  base: './',
  plugins: [react()],
})
