import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages: https://fberme84.github.io/ccmejorada/
export default defineConfig({
  base: '/ccmejorada/',
  plugins: [react()],
  ssgOptions: {
    script: 'async',
    dirStyle: 'nested',
    formatting: 'none',
  },
})
