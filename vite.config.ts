/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Build = UM arquivo .html autocontido (CSS+JS embutidos) para abrir com
// duplo clique no Chrome, sem servidor (file://). `base: './'` mantém os
// caminhos relativos. `assetsInclude` cobre o idioma do OCR (binário .gz vai
// embutido em base64 pelo `assetsInlineLimit` alto).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), viteSingleFile()],
  assetsInclude: ['**/*.traineddata.gz'],
  build: {
    cssCodeSplit: false,
    assetsInlineLimit: 100000000,
  },
  // Testes de tela passam de 5 s com a VPS ocupada: 20 s vale também para `npx vitest run <arquivo>`
  // (antes só o `npm test` tinha o --testTimeout e um arquivo avulso dava falso timeout — 09/12/2026).
  test: {
    testTimeout: 20000,
  },
})
