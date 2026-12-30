import './espaco.css'
import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { loop, openGl } from '../gl'
import { FORMS, TILT, build, planetAt, planets, swing } from './forms'
import type { Pose, View } from './places'
import { GLYPHS, frag, vert } from './shaders'

const COLD = planets.map(() => 0)
const ORBS = planetAt.flat()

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

/** O céu de caracteres. A cada quadro pergunta à página (`pose`) que forma tomar. */
export function Sky({ pose }: { pose: (view: View) => Pose }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const ask = useRef(pose)
  const reduced = usePrefersReducedMotion()
  useEffect(() => {
    ask.current = pose
  }, [pose])

  useEffect(() => {
    const node = canvas.current
    const engine = node && openGl(node, vert, frag)
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || reduced) return
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1
      mouse.ty = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', move)
    let alive = true
    let count = 0
    // Só a forma da tela é calculada na abertura; as outras vêm uma por quadro, sem segurar os textos.
    const waiting = new Set(Array.from({ length: FORMS }, (_, form) => form))
    let ensure: (form: number) => void = () => {}

    if (node && engine) {
      const { gl } = engine
      count = window.innerWidth < 768 ? 34000 : 90000
      const buffer = (slot: number, data: Float32Array | Uint8Array, size: number, type: number, unit: boolean) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
        gl.bufferData(gl.ARRAY_BUFFER, data as Float32Array<ArrayBuffer>, gl.STATIC_DRAW)
        gl.enableVertexAttribArray(slot)
        gl.vertexAttribPointer(slot, size, type, unit, 0, 0)
      }
      ensure = (form) => {
        if (!waiting.delete(form)) return
        const { place, color } = build(form, count)
        buffer(form, place, 4, gl.FLOAT, false)
        buffer(form + FORMS, color, 4, gl.UNSIGNED_BYTE, true)
      }
      buffer(FORMS * 2, Float32Array.from({ length: count }, () => Math.random()), 1, gl.FLOAT, false)
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      drawAtlas(gl)
      void document.fonts?.load("700 58px 'JetBrains Mono Variable'").then(() => alive && drawAtlas(gl))
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE)
      gl.clearColor(0.022, 0.034, 0.027, 1)
    }

    // Sem WebGL o laço continua: a pose também posiciona rótulos, logo e janelas da página.
    const stop = loop((now, delta) => {
      const width = window.innerWidth
      const height = window.innerHeight
      const next = ask.current({ width, height, time: reduced ? 0 : now, delta })
      if (!node || !engine) return
      ensure(next.from)
      ensure(next.to)
      if (now > 1.2) for (const form of waiting) {
        ensure(form)
        break
      }
      const { gl, at } = engine
      const small = width < 768
      const ratio = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5)
      const w = Math.round(width * ratio)
      const h = Math.round(height * ratio)
      if (node.width !== w || node.height !== h) {
        node.width = w
        node.height = h
        gl.viewport(0, 0, w, h)
      }
      mouse.x += (mouse.tx - mouse.x) * 0.05
      mouse.y += (mouse.ty - mouse.y) * 0.05
      gl.uniform1i(at('from'), next.from)
      gl.uniform1i(at('to'), next.to)
      gl.uniform1f(at('blend'), next.blend)
      gl.uniform1f(at('pane'), next.pane ?? 1)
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
      gl.uniform1f(at('dense'), 0.88 * (next.light ?? 1))
      gl.uniform2f(at('mouse'), mouse.x, mouse.y)
      gl.uniform3fv(at('place'), next.place)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.POINTS, 0, count)
    })
    return () => {
      alive = false
      stop()
      window.removeEventListener('pointermove', move)
    }
  }, [reduced])

  return <canvas ref={canvas} aria-hidden="true" className="es-sky" />
}
