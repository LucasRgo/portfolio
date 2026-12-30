// Lista o conteudo pendente: todo fill() / [PREENCHER] em src/content.
// Uso: npm run todo
import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'

const ROOT = 'src/content'
const PATTERN = /fill\(\s*'([^']*)'\s*\)|fill\(\s*\)|\[PREENCHER(?::\s*([^\]]*))?\]/g

async function* files(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* files(path)
    else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) && entry.name !== 'placeholder.ts') yield path
  }
}

let total = 0
for await (const file of files(ROOT)) {
  const lines = (await readFile(file, 'utf8')).split('\n')
  lines.forEach((line, i) => {
    for (const match of line.matchAll(PATTERN)) {
      total++
      console.log(`${relative('.', file)}:${i + 1}  ${match[1] ?? match[2] ?? '(sem dica)'}`)
    }
  })
}
console.log(total ? `\n${total} pendência(s) de conteúdo` : 'nenhuma pendência de conteúdo')
