// Gera os retratos em ASCII (src/content/ascii.ts) a partir das fotos de assets/source.
// Uso: npm run ascii  (rode de novo sempre que trocar a foto de origem)
import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'

// Do mais vazio ao mais denso: em fundo escuro, pixel claro vira caractere denso.
const RAMP = ' .`:-=+*cox%#&@'
// Caractere monoespacado e ~2x mais alto que largo.
const CHAR_ASPECT = 0.5

async function toAscii(input, { cols, crop, alpha = false, gamma = 1, contrast = 1, trim = true }) {
  let img = sharp(input)
  if (crop) img = img.extract(crop)
  const meta = await img.clone().metadata()
  const w = crop?.width ?? meta.width
  const h = crop?.height ?? meta.height
  const rows = Math.round(cols * (h / w) * CHAR_ASPECT)
  const { data, info } = await img
    .resize(cols, rows, { fit: 'fill' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  // Normaliza o brilho pelo intervalo real da imagem (ignorando transparencia).
  const lum = []
  for (let i = 0; i < info.width * info.height; i++) {
    const [r, g, b, a] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2], data[i * 4 + 3]]
    lum.push(alpha && a < 90 ? -1 : (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255)
  }
  const visible = lum.filter((v) => v >= 0).sort((a, b) => a - b)
  const lo = visible[Math.floor(visible.length * 0.02)] ?? 0
  const hi = visible[Math.floor(visible.length * 0.98)] ?? 1

  const lines = []
  for (let y = 0; y < info.height; y++) {
    let line = ''
    for (let x = 0; x < info.width; x++) {
      const v = lum[y * info.width + x]
      if (v < 0) {
        line += ' '
        continue
      }
      let n = Math.min(1, Math.max(0, (v - lo) / (hi - lo || 1)))
      n = Math.min(1, Math.max(0, (n - 0.5) * contrast + 0.5)) ** gamma
      // Em recortes, todo pixel da pessoa ganha ao menos um ponto para manter a silhueta.
      const min = alpha ? 1 : 0
      line += RAMP[Math.min(RAMP.length - 1, min + Math.round(n * (RAMP.length - 1 - min)))]
    }
    lines.push(trim ? line.replace(/\s+$/, '') : line)
  }
  if (!trim) return lines
  while (lines.length && !lines[0].trim()) lines.shift()
  while (lines.length && !lines.at(-1).trim()) lines.pop()
  return lines
}

const portrait = await toAscii('assets/source/profile/dark_sem.png', {
  cols: 36,
  crop: { left: 250, top: 200, width: 580, height: 824 },
  alpha: true,
  gamma: 0.8,
  contrast: 1.15,
})

// A mesma foto que aparece no site, inteira e sem aparar: o ASCII cobre a foto ponto a ponto.
const photo = await toAscii('public/img/lucas-1200.webp', {
  cols: 104,
  gamma: 0.9,
  contrast: 1.25,
  trim: false,
})

const banner = (name, lines) => `export const ${name}: readonly string[] = ${JSON.stringify(lines, null, 2)}\n`

await writeFile(
  'src/content/ascii.ts',
  `// Gerado por scripts/ascii.mjs. Nao edite a mao: rode \`npm run ascii\`.\n\n` +
    `/** Recorte sem fundo, para o neofetch do terminal. */\n` +
    banner('portrait', portrait) +
    `\n/** A foto do hero (lucas-1200.webp) inteira em ASCII, ${photo[0].length}x${photo.length}, sem aparar: sobrepoe a foto exata. */\n` +
    banner('photoAscii', photo),
)
console.log(`ascii: portrait ${portrait.length} linhas, foto ${photo.length} linhas`)
console.log(photo.join('\n'))
