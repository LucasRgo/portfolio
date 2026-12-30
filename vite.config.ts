/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Node 22+ traz um localStorage proprio que encobre o do jsdom (e vem undefined sem
// --localstorage-file). Desligamos o nativo nos workers de teste.
const nodeMajor = Number(process.versions.node.split('.')[0])
const testExecArgv = nodeMajor >= 22 ? ['--no-experimental-webstorage'] : []

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/',
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    rollupOptions: {
      output: {
        // Bibliotecas mudam pouco: num chunk próprio, o cache sobrevive aos deploys de conteúdo.
        manualChunks: (id) => (/node_modules\/(react|react-dom|react-router|framer-motion|motion-)/.test(id) ? 'vendor' : undefined),
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    restoreMocks: true,
    execArgv: testExecArgv,
  },
})
