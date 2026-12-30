/** Do aparelho forte ao fraco: parte dos pontos desenhada, nitidez, e quanto brilho compensa os que faltam. */
export const LEVELS = [
  { share: 1, sharp: 1, glow: 1 },
  { share: 0.7, sharp: 0.85, glow: 1.12 },
  { share: 0.48, sharp: 0.7, glow: 1.28 },
  { share: 0.3, sharp: 0.55, glow: 1.5 },
] as const

/** Abaixo de uns 42 quadros por segundo a rolagem já engasga. */
const SLOW = 1 / 42
const WINDOW = 40
/** O navegador está desenhando sem placa de vídeo? */
export function isSoftware(gl: WebGL2RenderingContext) {
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)))
}

const LAST = LEVELS.length - 1

/**
 * Mede os quadros e desce um degrau de cada vez até a rolagem ficar lisa. Se nem o último degrau
 * ajuda, o limite não é o desenho (economia de bateria do iPhone trava em 30): volta ao máximo.
 */
export function governor(mark = (level: number) => void (document.documentElement.dataset.power = String(level)), software = false) {
  // Sem placa de vídeo quem desenha é o processador, o mesmo que toca a página: começa no mais leve e fica.
  let level = software ? LAST : 0
  let settled = software
  if (software) mark(level)
  let frames = 0
  let total = 0
  let first = 0
  const move = (to: number) => {
    level = to
    mark(level)
    // Os primeiros quadros depois da troca pagam a troca, não contam.
    frames = -12
    total = 0
  }
  return {
    /** Recebe a duração do quadro e devolve o degrau a usar. `busy` deixa de fora os quadros da carga. */
    step(delta: number, busy = false) {
      if (settled || busy || !delta) return level
      frames++
      if (frames <= 0) return level
      total += delta
      if (frames < WINDOW) return level
      const mean = total / frames
      if (mean <= SLOW) {
        frames = total = 0
        // Já leve o bastante; continua medindo, porque uma cena mais pesada pode vir.
        return level
      }
      if (!level) first = mean
      if (level < LAST) move(level + 1)
      else {
        settled = true
        if (mean > first * 0.85) move(0)
      }
      return level
    },
  }
}
