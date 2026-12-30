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
  worker: { format: 'es' },
  build: {
    // O pós build lê a lista de arquivos para adiantar o que cada página usa, e depois a apaga.
    manifest: true,
    // `await` no topo do main.tsx; navegadores a partir de 2022.
    target: ['es2022', 'chrome89', 'firefox89', 'safari15'],
    rollupOptions: {
      output: {
        // Bibliotecas mudam pouco: em chunks próprios, o cache sobrevive aos deploys de conteúdo. A de animação
        // fica separada, porque a página principal abre sem ela.
        manualChunks: (id) =>
          /node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)
            ? 'vendor'
            : /node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(id)
              ? 'motion'
              : undefined,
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
