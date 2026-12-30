import { PHOTO_POSITION } from '@/components/brand/photo'
import { photoAscii } from '@/content/ascii'
import { profile } from '@/content/profile'

/** Sete formas para os mesmos caracteres. Cada uma: 4 floats (x, y, z, tamanho) e 4 bytes de cor por ponto. */
export const FORMS = 7
export const [GALAXY, PORTRAIT, SYSTEM, HOLE, FLIGHT, END, WINDOW] = [0, 1, 2, 3, 4, 5, 6] as const

type Rgb = [number, number, number]
/** A escala de scripts/ascii.mjs, do vazio ao denso. */
const RAMP = ' .`:-=+*cox%#&@'

function random(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

// Fósforo verde: #2bff4a no meio, quase branco no que brilha, escuro no que está longe.
const GREEN: Rgb = [0.1, 1, 0.2]
const PALE: Rgb = [0.78, 1, 0.82]
const DEEP: Rgb = [0.02, 0.42, 0.2]

/** Inclinação do sistema solar e balanço lento: os rótulos nunca se embolam. */
export const TILT = 0.72
export const swing = (time: number) => Math.sin(time * 0.14) * 0.16

/** Posições calculadas para nenhum rótulo encostar em outro no balanço. O mapa usa só os seis primeiros. */
export const planets: Array<{ radius: number; angle: number; size: number; color: Rgb }> = [
  { radius: 1.78, angle: 5.49, size: 0.14, color: PALE },
  { radius: 1.34, angle: 1.95, size: 0.15, color: GREEN },
  { radius: 2.1, angle: 4.71, size: 0.14, color: [0.65, 1, 0.25] },
  { radius: 1.67, angle: 0.79, size: 0.17, color: GREEN },
  { radius: 1.24, angle: 0.01, size: 0.15, color: [0.1, 0.95, 0.7] },
  { radius: 1.43, angle: 3.11, size: 0.16, color: PALE },
  { radius: 1.58, angle: 1.41, size: 0.17, color: GREEN },
  { radius: 1.88, angle: 3.95, size: 0.15, color: [0.1, 0.95, 0.7] },
  { radius: 2.01, angle: 2.19, size: 0.15, color: [0.65, 1, 0.25] },
]
/** No centro, o buraco negro dos guardrails: tem nome e reage, no lugar logo depois do último planeta. */
export const center = { radius: 0, angle: 0, size: 0.31 }
export const planetAt = planets.map((p) => [Math.cos(p.angle) * p.radius, 0, Math.sin(p.angle) * p.radius] as const)

export function build(form: number, count: number) {
  const place = new Float32Array(count * 4)
  const color = new Uint8Array(count * 4)
  const r = random(11 + form * 101)
  const bell = () => (r() + r() + r() + r() - 2) / 2
  let i = 0
  const put = (x: number, y: number, z: number, size: number, c: Rgb, light: number, tag = 0) => {
    if (i >= count) return
    // Sem listas temporárias: isto roda centenas de milhares de vezes antes do primeiro quadro.
    const k = i * 4
    place[k] = x
    place[k + 1] = y
    place[k + 2] = z
    place[k + 3] = size
    // A cor guarda metade da luz para caber em 8 bits; o shader dobra.
    color[k] = clamp(c[0] * light * 127, 0, 255)
    color[k + 1] = clamp(c[1] * light * 127, 0, 255)
    color[k + 2] = clamp(c[2] * light * 127, 0, 255)
    color[k + 3] = tag * 10
    i++
  }

  /** Um ponto do buraco negro dos guardrails: anel da trava ou disco. O shader dobra a luz e gira. */
  const hole = (glow: number, reach: number, tag = 0) => {
    const a = r() * 6.283
    if (r() < 0.1) {
      // Anel da trava: y + 100 avisa o shader que ele fica de frente para a câmera.
      const q = 0.76 + bell() * 0.014
      put(Math.cos(a) * q, Math.sin(a) * q + 100, 0.02, 0.75, GREEN, 0.95 * glow, tag)
      return
    }
    const q = 0.86 + r() ** 1.9 * reach
    const h = clamp((q - 0.86) / 1.5)
    const band = 0.55 + 0.45 * Math.sin(q * 46) * Math.sin(q * 17)
    put(Math.cos(a) * q, bell() * 0.035 * q, Math.sin(a) * q, 0.8, mix([0.8, 1, 0.8], [0.04, 0.6, 0.24], h ** 0.4), 0.7 * glow * band * (1.2 - h) * (0.5 + r() * 0.7), tag)
  }

  // Toda forma guarda um pouco de céu, para nunca flutuar no vazio.
  if (form !== FLIGHT) {
    for (let k = count * 0.06; k > 0; k--) {
      put((r() - 0.5) * 11, (r() - 0.5) * 7, -r() * 4 + 0.6, 0.6 + r() ** 14 * 2.6, r() < 0.5 ? PALE : GREEN, 0.75 * (0.25 + r() ** 4), form === PORTRAIT ? 1 : 0)
    }
  }

  if (form === GALAXY || form === END) {
    // Névoa: poucos pontos enormes e quase transparentes dão corpo aos braços.
    for (let k = 0; k < count * 0.022; k++) {
      const q = 0.35 + r() ** 0.9 * 2.1
      const a = Math.floor(r() * 4) * 1.5708 + Math.log(q * 3.8) * 2.5 + bell() * 0.5
      put(Math.cos(a) * q, bell() * 0.05, Math.sin(a) * q, 11 + r() * 14, r() < 0.3 ? [0.02, 0.5, 0.5] : [0.05, 0.75, 0.22], 0.06)
    }
    while (i < count) {
      // Os braços nascem de um núcleo aceso, feito só de caracteres.
      const core = r() < 0.07
      const q = core ? 0.02 + r() ** 1.4 * 0.36 : 0.2 + r() ** 0.85 * 2.44
      const arm = Math.floor(r() * 4) * 1.5708
      const loose = r() < 0.76 ? 0.11 + q * 0.13 : 0.9
      const a = arm + Math.log(q * 3.8) * 2.5 + bell() * loose * (0.45 / q + 0.6)
      const h = clamp((q - 0.3) / 2.2)
      const spark = r() < 0.05
      const c = spark ? PALE : h < 0.3 ? mix(PALE, GREEN, h / 0.3) : mix(GREEN, DEEP, ((h - 0.3) / 0.7) ** 1.3)
      put(Math.cos(a) * q, bell() * (core ? 0.16 : 0.05), Math.sin(a) * q, spark ? 1.7 : 0.85 + r() ** 12 * 2.2, c, spark ? 1 : (loose < 0.6 ? 0.95 : 0.4) * (1.15 - h * 0.35) * (0.4 + r()))
    }
  }

  if (form === PORTRAIT) {
    // O retrato em ASCII da página, célula por célula, no mesmo recorte da foto (caixa de 2.4 por 3).
    const cols = Math.max(...photoAscii.map((line) => line.length))
    const rows = photoAscii.length
    const { width, height } = profile.photo
    const fit = Math.max(2.4 / width, 3 / height)
    const [w, h] = [width * fit, height * fit]
    const left = -1.2 + (2.4 - w) * PHOTO_POSITION[0]
    const top = 1.5 - (3 - h) * PHOTO_POSITION[1]
    const cells: Array<[number, number, number]> = []
    photoAscii.forEach((line, row) =>
      [...line].forEach((ch, col) => {
        const x = left + ((col + 0.5) / cols) * w
        const y = top - ((row + 0.5) / rows) * h
        const ink = Math.max(0, RAMP.indexOf(ch)) / (RAMP.length - 1)
        if (ink && Math.abs(x) < 1.2 && Math.abs(y) < 1.5) cells.push([x, y, ink])
      }),
    )
    // Uma letra por célula desenha o rosto (marca 2, tamanho da célula); o resto é o brilho por baixo dela.
    for (const [x, y, ink] of cells) put(x, y, 0, h / rows, mix(GREEN, PALE, ink ** 2), 0.12 + ink ** 1.6 * 1.1, 2)
    while (i < count) {
      const [x, y, ink] = cells[Math.floor(r() * cells.length)]!
      put(x + ((r() - 0.5) * w) / cols, y + ((r() - 0.5) * h) / rows, 0, 0.8, GREEN, ink ** 2 * 0.09)
    }
  }

  if (form === SYSTEM) {
    while (i < count) {
      const kind = r()
      const z = r() * 2 - 1
      const a = r() * 6.283
      const w = Math.sqrt(1 - z * z)
      if (kind < 0.2) {
        hole(0.45, 1.25, planets.length * 2 + 1)
      } else {
        // A marca no alfa diz ao shader de quem é o ponto: 1 a N planeta, N+1 a 2N a órbita dele.
        const k = Math.floor(r() * planets.length)
        const p = planets[k]!
        if (kind < 0.46) put(Math.cos(a) * p.radius, bell() * 0.006, Math.sin(a) * p.radius, 0.5, GREEN, 0.24, k + 1 + planets.length)
        else {
          // Faixas e manchas, para o giro aparecer. Dia e noite ficam por conta do shader.
          const band = 0.55 + 0.45 * Math.sin(z * 9 + Math.sin(a * 2 + k) * 1.3)
          const [cx, , cz] = planetAt[k]!
          put(cx + Math.cos(a) * w * p.size, z * p.size, cz + Math.sin(a) * w * p.size, 0.6, mix(DEEP, p.color, band), 0.5, k + 1)
        }
      }
    }
  }

  if (form === HOLE) {
    while (i < count) hole(1, 1.75)
  }

  if (form === FLIGHT) {
    // Um túnel de caracteres: vazio no eixo, para a janela do projeto ficar limpa.
    while (i < count) {
      const a = r() * 6.283
      const q = 0.7 + r() ** 0.7 * 5
      put(Math.cos(a) * q * 1.35, Math.sin(a) * q * 0.85, r() * 9 - 5, 0.8 + r() ** 6 * 1.4, r() < 0.25 ? PALE : GREEN, i % 3 ? 0.12 : 0.3 + r() * 0.5)
    }
  }

  if (form === WINDOW) {
    // Partes marcadas no alfa; o shader as encaixa na janela real: 1 moldura, 2 divisória, 3 imagem, 4 texto.
    while (i < count) {
      const kind = r()
      const side = r() * 2 - 1
      const edge = r() < 0.5 ? -1 : 1
      if (kind < 0.3) put(r() < 0.62 ? side : edge, 0, bell() * 0.03, 0.85, mix(GREEN, PALE, r() * 0.5), 0.5, 1)
      else if (kind < 0.36) put(side, 0, bell() * 0.02, 0.8, GREEN, 0.35, 2)
      else if (kind < 0.68) put(Math.round(r() * 70) / 70, Math.round(r() * 40) / 40, bell() * 0.03, 0.8, mix(DEEP, GREEN, r()), 0.3, 3)
      else {
        const row = Math.floor(r() * 7)
        put(r() * [0.7, 1, 0.92, 0.97, 0.85, 0.95, 0.5][row]!, row / 6 + bell() * 0.02, 0, 0.8, mix(GREEN, PALE, r()), 0.4, 4)
      }
      // A moldura: quem ficou nos lados corre na vertical, os outros fecham em cima e embaixo.
      const at = (i - 1) * 4
      if (color[at + 3] === 10) place[at + 1] = Math.abs(place[at]!) === 1 ? r() * 2 - 1 : edge
    }
  }
  return { place, color }
}
