import { useEffect, useRef, type RefObject } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { whenIdle } from '@/onDemand'
import { FADE, feel, field } from '@/versions/espaco/gravity'
import { COLS, ROWS, cells } from './photo'

/** Tons das letras soltas, do verde ao quase branco. */
const SHADES = 4
const GLYPHS = '01<>/_{}$#;=+*()'
/** Folga em volta da foto, em frações dela, para os caracteres que se soltam: maior onde há mouse para empurrá-los. */
const pad = () => (window.innerWidth > 900 ? 0.16 : 0.055)

interface Loose {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  life: number
  glyph: string
}

/**
 * A foto se desfazendo em código: cada célula é um pedaço da foto, um caractere verde ou os dois. A fronteira nunca
 * para, os caracteres trocam o tempo todo e alguns se soltam. Embaixo fica o retrato só em código; a mistura surge e some por cima dele.
 */
export function MeltPhoto({ image, ascii, awake }: { image: RefObject<HTMLImageElement | null>; ascii: boolean; awake: boolean }) {
  const under = useRef<HTMLCanvasElement>(null)
  const mixed = useRef<HTMLCanvasElement>(null)
  const loose = useRef<HTMLCanvasElement>(null)
  const bare = useRef(ascii)
  const live = useRef(awake)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    bare.current = ascii
    live.current = awake
  }, [ascii, awake])

  useEffect(() => {
    const [code, blend, air, source] = [under.current, mixed.current, loose.current, image.current]
    const low = code?.getContext('2d')
    const top = blend?.getContext('2d')
    const sky = air?.getContext('2d')
    if (!code || !blend || !air || !source || !low || !top || !sky) return
    // Cópia sem `sizes`: com srcset o tamanho natural da <img> vem corrigido pela densidade e erra o recorte.
    const img = new Image()
    const w = window.innerWidth < 768 ? 9 : 12
    const h = w * 2
    const all = cells()
    const glyphs = all.map(() => GLYPHS[Math.floor(Math.random() * 16)]!)
    const edge = all.flatMap((c, i) => (c.code > 0.1 && c.code < 0.95 ? [i] : []))
    /** Onde há código à vista com a foto revelada; sem ela, o retrato inteiro é código. */
    const shown = all.flatMap((c, i) => (c.code > 0.25 && c.ink ? [i] : []))
    const whole = all.flatMap((c, i) => (c.ink ? [i] : []))
    let lit: number[] = []
    /** Letras fora do lugar, empurradas pelo ponteiro: a célula delas fica vazia até voltarem. */
    let lifted = new Set<number>()
    const PAD = pad()
    Object.assign(air.style, { inset: `${-PAD * 100}%`, width: `${100 + PAD * 200}%`, height: `${100 + PAD * 200}%` })
    /** Primeira pintura: o quadro ainda está vazio, nada a apagar. */
    let fresh = true
    const outer = all.filter((c) => c.code > 0.6 && c.ink > 0.15)

    /** Desenha uma célula com `photo` de foto (0 a 1) e o resto de código; `glow` acende a letra. */
    const paint = (ctx: CanvasRenderingContext2D, i: number, photo: number, glow = 0) => {
      const c = all[i]!
      const [x, y] = [c.col * w, c.row * h]
      if (!fresh) ctx.clearRect(x, y, w, h)
      if (photo > 0) {
        const [sw, sh] = [img.naturalWidth / COLS, img.naturalHeight / ROWS]
        ctx.globalAlpha = photo
        ctx.drawImage(img, c.col * sw, c.row * sh, sw, sh, x, y, w, h)
      }
      if (photo < 1 && !lifted.has(i)) {
        const pale = Math.max(c.ink ** 2 * 0.75, glow)
        ctx.fillStyle = `rgb(${43 + 157 * pale} 255 ${74 + 135 * pale})`
        // Um véu verde por baixo da letra dá corpo às partes claras, como nas partículas.
        ctx.globalAlpha = c.ink ** 2 * 0.22 * (1 - photo)
        ctx.fillRect(x, y, w, h)
        ctx.globalAlpha = Math.min(1, 0.06 + c.ink ** 1.4 * 1.1 + photo * 0.5 + glow * 0.5)
        if (c.ink || photo) ctx.fillText(glyphs[i]!, x + w / 2, y + h / 2)
      }
      ctx.globalAlpha = 1
    }
    /** Quanto da foto resta na célula: na faixa do meio a foto escurece e a letra aparece por cima dela. */
    const piece = (v: number) => (v < 0.25 ? 1 : v > 0.8 ? 0 : 1 - (v - 0.25) / 0.55)
    /** Célula que é só código não se repete em cima: a de baixo já mostra. */
    const melt = (i: number, shift = 0) => {
      const photo = piece(all[i]!.code + shift)
      if (photo) paint(top, i, photo)
      else if (!fresh) top.clearRect(all[i]!.col * w, all[i]!.row * h, w, h)
    }

    let frame = 0
    let last = 0
    let alive = true
    let near = true
    const drops: Loose[] = []
    const start = () => {
      for (const ctx of [low, top]) {
        ctx.canvas.width = COLS * w
        ctx.canvas.height = ROWS * h
        ctx.font = `800 ${w * 1.62}px 'JetBrains Mono Variable', monospace`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
      }
      // São milhares de células: pinta em goles curtos, para não segurar a página.
      let i = 0
      const sip = () => {
        const until = performance.now() + 7
        for (; i < all.length && performance.now() < until; i++) {
          paint(low, i, 0)
          melt(i)
        }
        if (i < all.length) frame = requestAnimationFrame(sip)
        else {
          fresh = false
          if (!reduced) frame = requestAnimationFrame(tick)
        }
      }
      sip()
    }
    /** As 16 letras já desenhadas em quatro tons: carimbar milhares delas custa bem menos do que escrevê-las. */
    const stamps = document.createElement('canvas')
    let stamp = 0
    const cut = (side: number) => {
      stamp = side
      stamps.width = side * 16
      stamps.height = side * SHADES
      const ctx = stamps.getContext('2d')!
      ctx.font = `800 ${side * 0.81}px 'JetBrains Mono Variable', monospace`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      for (let shade = 0; shade < SHADES; shade++) {
        const pale = (shade / (SHADES - 1)) * 0.75
        ctx.fillStyle = `rgb(${43 + 157 * pale} 255 ${74 + 135 * pale})`
        for (let k = 0; k < 16; k++) ctx.fillText(GLYPHS[k]!, (k + 0.5) * side, (shade + 0.5) * side)
      }
    }
    /** As letras sentem o ponteiro: saem da grade, são desenhadas soltas e voltam. */
    const push = (pool: number[], box: DOMRect, aw: number) => {
      const next = new Set<number>()
      const now = field
      let busy = !!now && (now.lens > 0.01 || now.charge > 0.001)
      if (now) for (let k = 2; k < now.waves.length; k += 4) busy ||= now.waves[k]! < FADE
      if (now && busy) {
        const [span, height, width, time] = [1 + 2 * PAD, window.innerHeight, window.innerWidth, performance.now() / 1000]
        const [cw, ch] = [box.width / span / COLS, box.height / span / ROWS]
        const [left, top0] = [box.x + PAD * COLS * cw, box.y + PAD * ROWS * ch]
        const dense = aw / box.width
        const move: [number, number] = [0, 0]
        const side = Math.ceil(cw * dense * 2)
        if (side !== stamp) cut(side)
        for (const i of pool) {
          const c = all[i]!
          const [x, y] = [left + (c.col + 0.5) * cw, top0 + (c.row + 0.5) * ch]
          feel(now, (x * 2 - width) / height, 1 - (y * 2) / height, (i * 0.618) % 1, time, move)
          const [mx, my] = [(move[0] * height) / 2, (-move[1] * height) / 2]
          const far = Math.abs(mx) + Math.abs(my)
          if (far < 1.5) continue
          next.add(i)
          if (c.ink < 0.08) continue
          const pale = Math.max(c.ink ** 2 * 0.75, Math.min(0.5, far / 60))
          sky.globalAlpha = Math.min(1, 0.2 + c.ink ** 1.4 * 1.1)
          const shade = Math.round((pale / 0.75) * (SHADES - 1))
          sky.drawImage(stamps, GLYPHS.indexOf(glyphs[i]!) * side, shade * side, side, side, Math.round((x + mx - box.x) * dense - side / 2), Math.round((y + my - box.y) * dense - side / 2), side, side)
        }
      }
      const was = lifted
      lifted = next
      for (const i of was) if (!next.has(i)) redo(i)
      for (const i of next) if (!was.has(i)) redo(i)
    }
    const redo = (i: number) => {
      paint(low, i, 0)
      melt(i)
    }
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const delta = Math.min(0.05, (now - last) / 1000)
      if (!near || !live.current || delta < 0.03) return
      last = now
      // Os caracteres trocam sem parar; os recém-trocados acendem por um instante.
      for (const i of lit) {
        paint(low, i, 0)
        melt(i)
      }
      const pool = bare.current ? whole : shown
      lit = Array.from({ length: Math.ceil(pool.length * 0.035) }, () => pool[Math.floor(Math.random() * pool.length)]!)
      for (const i of lit) {
        glyphs[i] = GLYPHS[Math.floor(Math.random() * 16)]!
        paint(low, i, 0, Math.random() ** 2)
        melt(i)
      }
      // A fronteira respira: algumas células trocam de lado e voltam.
      for (let k = 0; k < 26; k++) melt(edge[Math.floor(Math.random() * edge.length)]!, (Math.random() - 0.5) * 0.3)
      const box = air.getBoundingClientRect()
      const dense = Math.min(2, window.devicePixelRatio || 1)
      const [aw, ah] = [Math.round(box.width * dense), Math.round(box.height * dense)]
      if (air.width !== aw || air.height !== ah) {
        air.width = aw
        air.height = ah
      }
      sky.clearRect(0, 0, aw, ah)
      push(pool, box, aw)
      if (drops.length < 70 && outer.length) {
        for (let k = 0; k < 2; k++) {
          const c = outer[Math.floor(Math.random() * outer.length)]!
          const [u, v] = [c.col / COLS, c.row / ROWS]
          drops.push({ x: u, y: v, vx: (u - 0.5) * (0.05 + Math.random() * 0.1), vy: -0.03 - Math.random() * 0.09 * (1.2 - v), age: 0, life: 1 + Math.random() * 1.6, glyph: GLYPHS[Math.floor(Math.random() * 16)]! })
        }
      }
      const span = 1 + 2 * PAD
      sky.font = `700 ${(aw / span / COLS) * 2.1}px 'JetBrains Mono Variable', monospace`
      sky.fillStyle = '#c8ffd0'
      for (let k = drops.length - 1; k >= 0; k--) {
        const d = drops[k]!
        d.age += delta
        d.x += d.vx * delta
        d.y += d.vy * delta
        if (d.age > d.life) {
          drops.splice(k, 1)
          continue
        }
        sky.globalAlpha = Math.sin((d.age / d.life) * Math.PI)
        sky.fillText(d.glyph, ((d.x + PAD) / span) * aw, ((d.y + PAD) / span) * ah)
      }
      sky.globalAlpha = 1
    }
    // A foto só aparece depois da primeira rolagem: busca e pinta quando a página já abriu.
    const rest = whenIdle(() => {
      img.src = source.currentSrc || source.src
      void Promise.all([img.decode(), document.fonts?.load("800 20px 'JetBrains Mono Variable'")]).then(
        () => alive && start(),
        () => {},
      )
    })
    const seen = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([e]) => (near = e!.isIntersecting))
    seen?.observe(code)
    return () => {
      alive = false
      rest()
      cancelAnimationFrame(frame)
      seen?.disconnect()
    }
  }, [image, reduced])

  return (
    <>
      <canvas ref={under} aria-hidden="true" className="absolute inset-0 size-full" />
      <canvas
        ref={mixed}
        aria-hidden="true"
        className={`absolute inset-0 size-full transition-opacity duration-1000 ease-in-out motion-reduce:transition-none ${ascii ? 'opacity-0' : 'opacity-100'}`}
      />
      <canvas ref={loose} aria-hidden="true" className="pointer-events-none absolute" />
    </>
  )
}
