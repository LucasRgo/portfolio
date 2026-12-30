/** O mínimo de WebGL2 para as versões: compila, avisa se falhar e devolve null sem suporte. */
export function openGl(canvas: HTMLCanvasElement, vert: string, frag: string) {
  let gl: WebGL2RenderingContext | null = null
  try {
    gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })
  } catch {
    return null
  }
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader))
      return null
    }
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program))
    return null
  }
  gl.useProgram(program)
  const cache = new Map<string, WebGLUniformLocation | null>()
  const at = (name: string) => {
    if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name))
    return cache.get(name)!
  }
  return { gl, program, at }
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
