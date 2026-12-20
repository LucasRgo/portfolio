// Pos build: fallback de SPA para o GitHub Pages (404.html).
// A fase de SEO troca isto por HTML pre renderizado por rota e sitemap.xml.
import { copyFile } from 'node:fs/promises'

await copyFile('dist/index.html', 'dist/404.html')
console.log('dist/404.html criado')
