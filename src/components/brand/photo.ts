import { photoAscii } from '@/content/ascii'

/** Mesmo enquadramento do `object-position` da foto, em frações (x, y). Serve à <img>, ao ASCII e às partículas. */
export const PHOTO_POSITION = [0.5, 0.18] as const
/** A escala de scripts/ascii.mjs, do vazio ao denso. */
const RAMP = ' .`:-=+*cox%#&@'

/** Contorno da pessoa na foto (lucas-*.webp), em pixels da versão de 800 por 1000. Trocou a foto, refaça. */
// prettier-ignore
const OUTLINE = [
  385, 8, 330, 22, 288, 58, 267, 110, 264, 180, 255, 195, 260, 245, 280, 275, 290, 322, 246, 385, 150, 440, 84, 484, 64, 560, 56, 720,
  88, 860, 130, 955, 180, 975, 178, 1000, 646, 1000, 618, 938, 700, 925, 746, 810, 736, 720, 712, 600, 682, 505, 640, 455, 545, 418,
  468, 345, 466, 300, 480, 252, 508, 238, 517, 200, 506, 180, 507, 110, 490, 62, 442, 24,
]

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ramp = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const hash = (x: number, y: number, k = 0) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453
  return s - Math.floor(s)
}
/** Ruído em manchas, para a borda se desfazer em pedaços e não em chuvisco. */
const blotch = (x: number, y: number) => {
  const [i, j] = [Math.floor(x), Math.floor(y)]
  const [u, v] = [ramp(0, 1, x - i), ramp(0, 1, y - j)]
  const top = hash(i, j) * (1 - u) + hash(i + 1, j) * u
  const low = hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u
  return top * (1 - v) + low * v
}

/** Distância até o contorno, em larguras de foto: positiva fora da pessoa, negativa dentro. */
function away(x: number, y: number) {
  let inside = false
  let best = Infinity
  for (let i = 0, j = OUTLINE.length - 2; i < OUTLINE.length; j = i, i += 2) {
    const [ax, ay, bx, by] = [OUTLINE[j]!, OUTLINE[j + 1]!, OUTLINE[i]!, OUTLINE[i + 1]!]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside
    const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))
    best = Math.min(best, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)))
  }
  return ((inside ? -1 : 1) * best) / 800
}

export interface Cell {
  col: number
  row: number
  /** Quão claro é o caractere, de 0 a 1. */
  ink: number
  /** Quanto a célula já virou código: até 0,5 ainda é foto; acima disso, caractere. */
  code: number
}

export const COLS = Math.max(...photoAscii.map((line) => line.length))
export const ROWS = photoAscii.length
let made: Cell[] | undefined

/** As células da foto. Perto da pessoa é foto; longe dela é código, que rareia até sumir: a silhueta acompanha o corpo, sem fechar um retângulo. */
export function cells() {
  if (made) return made
  made = []
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const [u, v] = [(col + 0.5) / COLS, (row + 0.5) / ROWS]
      const out = away(u * 800, v * 1000)
      const edge = Math.min(u, 1 - u, (1 - v) * 1.25, v * 1.25)
      const noise = blotch(col / 5, row / 2.5) * 0.65 + hash(col, row) * 0.35 - 0.5
      // Em cima o fundo se desfaz logo depois do contorno; embaixo ele dura mais.
      const reach = 0.13 + 0.3 * ramp(0.3, 0.85, v)
      const shoulder = out < 0 ? 0.42 * ramp(-0.035, 0, out) * ramp(0.36, 0.5, v) : 0
      const code = Math.max(out / reach, shoulder, 1.05 * (1 - edge / 0.1)) + noise * 0.75
      // Rosto e pescoço ficam limpos: ali é só foto.
      const face = out < 0.004 && v > 0.012 && v < 0.42
      // O recorte segue o contorno da pessoa, em manchas; onde o corpo encosta na beirada da foto, ela se rasga fundo e raso.
      const ragged = blotch(col / 7 + 31, row / 3.5 + 17)
      const torn = Math.max(ramp(0.05, 0.2, out + (ragged - 0.5) * 0.13) * 1.05, ramp(0.03 + 0.11 * ragged, 0, edge))
      if (hash(col, row, 3) * 0.6 + blotch(col / 4 + 9, row / 2 + 9) * 0.4 < torn && !face) continue
      const ink = Math.max(0, RAMP.indexOf(photoAscii[row]![col] ?? ' ')) / (RAMP.length - 1)
      made.push({ col, row, ink, code: face ? 0 : Math.max(0, code) })
    }
  }
  return made
}
