type Uniforms = (name: string) => WebGLUniformLocation | null

/**
 * O mínimo de WebGL2: manda compilar sem esperar. `poll` devolve os uniforms quando a placa termina
 * (null enquanto não); perguntar antes da hora travaria a página até ela acabar.
 */
export function compileGl(canvas: HTMLCanvasElement, vert: string, frag: string) {
  let gl: WebGL2RenderingContext | null = null
  try {
    gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })
  } catch {
    return null
  }
  if (!gl) return null
  const it = gl
  const program = it.createProgram()
  const shaders = ([[it.VERTEX_SHADER, vert], [it.FRAGMENT_SHADER, frag]] as const).map(([type, source]) => {
    const shader = it.createShader(type)!
    it.shaderSource(shader, source)
    it.compileShader(shader)
    it.attachShader(program, shader)
    return shader
  })
  it.linkProgram(program)
  // A cerca só abre quando a placa passou por tudo o que veio antes dela, e perguntar por ela não bloqueia.
  const fence = it.fenceSync(it.SYNC_GPU_COMMANDS_COMPLETE, 0)
  it.flush()
  let failed = false
  const poll = (wait = false): Uniforms | null => {
    if (failed || (!wait && fence && it.getSyncParameter(fence, it.SYNC_STATUS) !== it.SIGNALED)) return null
    if (!it.getProgramParameter(program, it.LINK_STATUS)) {
      failed = true
      console.error(it.getProgramInfoLog(program), ...shaders.map((shader) => it.getShaderInfoLog(shader)))
      return null
    }
    it.useProgram(program)
    const cache = new Map<string, WebGLUniformLocation | null>()
    return (name) => {
      if (!cache.has(name)) cache.set(name, it.getUniformLocation(program, name))
      return cache.get(name)!
    }
  }
  return { gl: it, program, poll }
}

/** Compila e espera: null sem suporte ou com erro. */
export function openGl(canvas: HTMLCanvasElement, vert: string, frag: string) {
  const made = compileGl(canvas, vert, frag)
  const at = made?.poll(true)
  return made && at ? { gl: made.gl, program: made.program, at } : null
}

/** Laço de quadros que para com a aba escondida. Devolve a função que encerra. */
export function loop(draw: (seconds: number, delta: number) => void) {
  let id = 0
  let last = performance.now()
  const tick = (now: number) => {
    // O primeiro quadro pode vir com horário anterior ao início do laço.
    const delta = clamp((now - last) / 1000, 0, 0.1)
    last = now
    if (document.visibilityState === 'visible') draw(now / 1000, delta)
    id = requestAnimationFrame(tick)
  }
  id = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(id)
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
