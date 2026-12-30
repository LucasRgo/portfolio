import { COLS, ROWS, cells } from '@/components/brand/photo'
import { DEEP, END, FLIGHT, GALAXY, GREEN, HOLE, PALE, PORTRAIT, SYSTEM, WINDOW, planetAt, planets, type Rgb } from './forms'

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

/** Os pontos de uma forma: 4 floats (x, y, z, tamanho) e 4 bytes de cor cada um. */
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
    // As mesmas células do retrato da página, na caixa de 2.4 por 3: a beirada já nasce rasgada.
    const [w, h] = [2.4 / COLS, 3 / ROWS]
    const lit = cells().filter((c) => c.ink)
    const at = (col: number, row: number) => [(col + 0.5) * w - 1.2, 1.5 - (row + 0.5) * h] as const
    // Uma letra por célula desenha o rosto (marca 2, tamanho da célula); o resto é o brilho por baixo dela.
    for (const { col, row, ink } of lit) put(...at(col, row), 0, h, mix(GREEN, PALE, ink ** 2), 0.12 + ink ** 1.6 * 1.1, 2)
    while (i < count) {
      const c = lit[Math.floor(r() * lit.length)]!
      put(...at(c.col + r() - 0.5, c.row + r() - 0.5), 0, 0.8, GREEN, c.ink ** 2 * 0.09)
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
      put(Math.cos(a) * q * 1.35, Math.sin(a) * q * 0.85, r() * 9 - 5, 0.8 + r() ** 6 * 1.4, r() < 0.25 ? PALE : GREEN, i % 3 ? 0.22 : 0.4 + r() * 0.55)
    }
  }

  if (form === WINDOW) {
    // Só a moldura, e o centro vazio: x é o lugar no contorno (0 a 1), y é quanto o ponto se afasta da linha.
    while (i < count) {
      // Um em cada seis nunca entra na moldura: anda no fundo, como na estrada (alfa marcado, lugar vindo da forma 4).
      if (i % 6 === 5) {
        put(0, 0, 0, 0.8 + r() ** 6 * 1.4, r() < 0.25 ? PALE : GREEN, 0.4 + r() * 0.5, 1)
        continue
      }
      const kind = r()
      const out = kind < 0.66 ? bell() * 0.014 : kind < 0.94 ? bell() * 0.07 : bell() * 0.26
      put(r(), out, bell() * 0.02, kind < 0.66 ? 0.9 : 0.75, mix(GREEN, PALE, kind < 0.66 ? r() * 0.7 : 0), kind < 0.66 ? 0.42 : 0.16)
    }
  }
  return { place, color }
}
