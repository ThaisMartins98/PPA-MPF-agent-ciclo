import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// MVP H1'27 — porta 5178 para comparar com o full potential (5176)
// VITE_BASE define o subcaminho do GitHub Pages (ex.: /PPA-MPF-mvp/); local usa '/'.
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
  server: {
    port: 5178,
    strictPort: true,
  },
})
