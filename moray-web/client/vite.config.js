import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// Dos páginas: la web principal (index.html) y la vitrina de piezas (vitrina/index.html).
// En GitHub Pages quedan en /Moray/ y /Moray/vitrina/ (la base se da al construir: --base=/Moray/).
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        principal: resolve(import.meta.dirname, 'index.html'),
        vitrina: resolve(import.meta.dirname, 'vitrina/index.html'),
      },
    },
  },
})
