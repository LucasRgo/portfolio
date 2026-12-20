// Gera as imagens otimizadas (webp) de public/img a partir de assets/source.
// Uso: npm run images  (rode de novo sempre que trocar uma imagem de origem)
import { mkdir, readdir } from 'node:fs/promises'
import { basename, extname, join } from 'node:path'
import sharp from 'sharp'

const SRC = 'assets/source'
const OUT = 'public/img'
const QUALITY = 78

async function ensure(dir) {
  await mkdir(dir, { recursive: true })
}

async function profile() {
  await ensure(OUT)
  const input = join(SRC, 'profile/natural.jpg')
  const { width, height } = await sharp(input).metadata()
  // Recorte 4:5 levemente deslocado para centralizar o rosto.
  const cropW = Math.round(height * 0.8)
  const left = Math.min(width - cropW, Math.max(0, Math.round(width * 0.52 - cropW / 2)))
  for (const w of [480, 800, 1200]) {
    await sharp(input)
      .extract({ left, top: 0, width: cropW, height })
      .resize({ width: w })
      .webp({ quality: QUALITY })
      .toFile(join(OUT, `lucas-${w}.webp`))
  }
}

async function folder(name, widths) {
  const dir = join(SRC, name)
  const out = join(OUT, name)
  await ensure(out)
  for (const file of await readdir(dir)) {
    const stem = basename(file, extname(file))
    const [main, ...extra] = widths
    await sharp(join(dir, file)).resize({ width: main, withoutEnlargement: true }).webp({ quality: QUALITY }).toFile(join(out, `${stem}.webp`))
    for (const w of extra) {
      await sharp(join(dir, file))
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: QUALITY })
        .toFile(join(out, `${stem}-${w}.webp`))
    }
  }
}

await profile()
await folder('projects', [1280, 640])
await folder('testimonials', [860])
await folder('certs', [800])
console.log('imagens geradas em', OUT)
