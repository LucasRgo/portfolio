import './espaco.css'
import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { compileGl, loop } from '../gl'
import { FORMS, TILT, planetAt, planets, swing } from './forms'
import { gravity } from './gravity'
import type { Pose, View } from './places'
import { LEVELS, governor, isSoftware } from './power'
import { GLYPHS, frag, vert } from './shaders'

/** Sem troca de projeto, a janela não tem para onde ir. */
const STILL = [0, 0, 0, 0] as const
const COLD = planets.map(() => 0)
const ORBS = planetAt.flat()

interface Points {
  /** A placa de vídeo já acordou. */
  awake?: true
  form?: number
  place?: Float32Array
  color?: Uint8Array
  seed?: Float32Array
}

/** Os 16 caracteres num só desenho, para a placa de vídeo carimbar milhares deles. */
function drawAtlas(gl: WebGL2RenderingContext) {
  const c = document.createElement('canvas')
  c.width = 64 * GLYPHS.length
  c.height = 64
  const ctx = c.getContext('2d')
  if (!ctx) return
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.fillStyle = '#fff'
  ctx.font = "700 58px 'JetBrains Mono Variable', monospace"
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ;[...GLYPHS].forEach((ch, i) => ctx.fillText(ch, i * 64 + 32, 34))
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
  gl.generateMipmap(gl.TEXTURE_2D)
}

/** Os pontos já calculados: ir da viagem para um projeto não refaz a conta. */
const made = new Map<number, Points[]>()

/** Calcula os pontos fora da página; sem worker, faz a mesma conta aqui, uma forma por vez. */
function compute(count: number, order: number[], deliver: (points: Points) => void) {
  const known = made.get(count)
  if (known?.length === FORMS + 1) {
    // Os números aleatórios primeiro, depois as formas na ordem pedida.
    const rank = (points: Points) => (points.form === undefined ? -1 : order.indexOf(points.form))
    deliver({ awake: true })
    ;[...known].sort((a, b) => rank(a) - rank(b)).forEach(deliver)
    return () => {}
  }
  const fresh: Points[] = []
  made.set(count, fresh)
  const receive = (points: Points) => {
    if (!points.awake) fresh.push(points)
    deliver(points)
  }
  let alive = true
  const here = async () => {
    receive({ awake: true })
    const { build } = await import('./build')
    receive({ seed: Float32Array.from({ length: count }, () => Math.random()) })
    for (const form of order) {
      if (!alive) return
      receive({ form, ...build(form, count) })
      await new Promise((next) => setTimeout(next, 30))
    }
  }
  let worker: Worker | undefined
  try {
    worker = new Worker(new URL('./forms.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (e: MessageEvent<Points>) => alive && receive(e.data)
    worker.onerror = () => {
      worker?.terminate()
      if (alive) void here()
    }
    worker.postMessage({ count, order })
  } catch {
    void here()
  }
  return () => {
    alive = false
    worker?.terminate()
  }
}

/** O céu de caracteres. A cada quadro pergunta à página (`pose`) que forma tomar. */
export function Sky({ pose }: { pose: (view: View) => Pose }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const ask = useRef(pose)
  const reduced = usePrefersReducedMotion()
  /** Sobe quando o aparelho devolve a placa de vídeo depois de tomá-la (celular em segundo plano). */
  const [life, setLife] = useState(0)
  useEffect(() => {
    ask.current = pose
  }, [pose])

  useEffect(() => {
    const node = canvas.current
    let engine: ReturnType<typeof compileGl> = null
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || reduced) return
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1
      mouse.ty = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', move)
    const pull = reduced ? null : gravity()
    let alive = true
    let lost = false
    const drop = (e: Event) => {
      e.preventDefault()
      lost = true
    }
    const back = () => setLife((n) => n + 1)
    node?.addEventListener('webglcontextlost', drop)
    node?.addEventListener('webglcontextrestored', back)

    const count = window.innerWidth < 768 ? 34000 : 90000
    const inbox: Points[] = []
    const ready = new Set<number>()
    let seeded = false
    let cancel: (() => void) | undefined
    let at: ((name: string) => WebGLUniformLocation | null) | null = null
    let power = governor()

    /** Uma entrega por quadro, para a subida dos pontos à placa de vídeo não travar a rolagem. */
    const upload = (gl: WebGL2RenderingContext) => {
      const points = inbox.shift()
      if (!points) return
      const buffer = (slot: number, data: Float32Array | Uint8Array, size: number, type: number, unit: boolean) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
        gl.bufferData(gl.ARRAY_BUFFER, data as Float32Array<ArrayBuffer>, gl.STATIC_DRAW)
        gl.enableVertexAttribArray(slot)
        gl.vertexAttribPointer(slot, size, type, unit, 0, 0)
      }
      if (points.seed) {
        buffer(FORMS * 2, points.seed, 1, gl.FLOAT, false)
        seeded = true
      }
      if (points.form === undefined) return
      buffer(points.form, points.place!, 4, gl.FLOAT, false)
      buffer(points.form + FORMS, points.color!, 4, gl.UNSIGNED_BYTE, true)
      ready.add(points.form)
    }

    // Sem WebGL o laço continua: a pose também posiciona rótulos, logo e janelas da página.
    const stop = loop((now, delta) => {
      const width = window.innerWidth
      const height = window.innerHeight
      const next = ask.current({ width, height, time: reduced ? 0 : now, delta })
      pull?.step(delta, width, height)
      if (!node || lost) return
      if (!cancel) {
        // As formas da tela vêm primeiro; as outras chegam enquanto a pessoa lê.
        const order = [...new Set([next.from, next.to, ...Array.from({ length: FORMS }, (_, form) => form)])]
        cancel = compute(count, order, (points) => (points.awake ? (engine = compileGl(node, vert, frag)) : inbox.push(points)))
      }
      if (!engine) return
      const { gl } = engine
      if (!at) {
        at = engine.poll()
        if (!at) return
        if (isSoftware(gl)) power = governor(undefined, true)
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
        drawAtlas(gl)
        void document.fonts?.load("700 58px 'JetBrains Mono Variable'").then(() => alive && !lost && drawAtlas(gl))
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE, gl.ONE)
        gl.clearColor(0.022, 0.034, 0.027, 1)
      }
      upload(gl)
      // Os três primeiros pacotes são os números e as duas formas da tela: chegam juntos.
      if (ready.size < 2) for (let k = 0; k < 2; k++) upload(gl)
      // Enquanto uma das duas formas não chega, a outra segura a tela.
      const from = ready.has(next.from) ? next.from : next.to
      const to = ready.has(next.to) ? next.to : next.from
      if (!seeded || !ready.has(from) || !ready.has(to)) return
      node.style.opacity = '1'

      const small = width < 768
      const { share, sharp, glow } = LEVELS[power.step(delta, inbox.length > 0 || ready.size < FORMS)]!
      const ratio = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5) * sharp
      const w = Math.round(width * ratio)
      const h = Math.round(height * ratio)
      if (node.width !== w || node.height !== h) {
        node.width = w
        node.height = h
        gl.viewport(0, 0, w, h)
      }
      mouse.x += (mouse.tx - mouse.x) * 0.05
      mouse.y += (mouse.ty - mouse.y) * 0.05
      gl.uniform1i(at('from'), from)
      gl.uniform1i(at('to'), to)
      gl.uniform1f(at('blend'), next.blend)
      gl.uniform1f(at('pane'), next.pane ?? 1)
      gl.uniform4f(at('goal'), ...(next.goal ?? STILL))
      gl.uniform1f(at('travel'), next.travel ?? 0)
      gl.uniform1f(at('time'), reduced ? 0 : now)
      gl.uniform1f(at('lean'), swing(reduced ? 0 : now))
      gl.uniform1f(at('tilt'), next.tilt ?? TILT)
      gl.uniform1f(at('sway'), next.sway ?? 1)
      gl.uniform1fv(at('heat'), next.heat ? COLD.map((_, i) => next.heat![i] ?? -1) : COLD)
      gl.uniform1f(at('core'), next.heat ? (next.heat[planets.length] ?? 0) : 0)
      gl.uniform3fv(at('orb'), ORBS)
      gl.uniform1f(at('aspect'), width / height)
      gl.uniform1f(at('px'), h / 900)
      gl.uniform1f(at('dense'), 0.88 * (next.light ?? 1) * glow)
      gl.uniform2f(at('mouse'), mouse.x, mouse.y)
      gl.uniform3fv(at('place'), next.place)
      if (pull) {
        const { hand, tail, lens, charge, box, snug, waves } = pull.now
        gl.uniform4f(at('hand'), ...hand, ...tail)
        gl.uniform3f(at('pull'), lens, charge, snug)
        gl.uniform4f(at('box'), ...box)
        gl.uniform4fv(at('wave'), waves)
      }
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.POINTS, 0, Math.round(count * share))
    })
    return () => {
      alive = false
      stop()
      cancel?.()
      window.removeEventListener('pointermove', move)
      pull?.stop()
      node?.removeEventListener('webglcontextlost', drop)
      node?.removeEventListener('webglcontextrestored', back)
    }
  }, [reduced, life])

  return <canvas ref={canvas} aria-hidden="true" className="es-sky" />
}
