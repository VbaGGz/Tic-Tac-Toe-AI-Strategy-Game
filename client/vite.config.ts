import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the repo under /<repo-name>/
// When VITE_BASE is not set (local dev), use '/'
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE ?? '/',
})
