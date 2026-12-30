import { useEffect, useRef } from 'react'

const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789LUCASGOVEIA<>/{}$#'
const DURATION = 7000

/** Chuva de caracteres na cor do tema. Clique ou Esc encerra. */
export function MatrixRain({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) {
      onDone()
      return
    }
    const styles = getComputedStyle(document.documentElement)
    const accent = styles.getPropertyValue('--accent').trim() || '#4ade80'
    const bg = styles.getPropertyValue('--bg').trim() || '#000'
    const size = 16
    let columns: number[] = []
    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      columns = Array.from({ length: Math.ceil(canvas.width / size) }, () => Math.random() * -40)
    }
    resize()
    window.addEventListener('resize', resize)

    const start = performance.now()
    let frame = 0
    let last = 0
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      if (now - last < 45) return
      last = now
      const elapsed = now - start
      ctx.globalAlpha = 1
      ctx.fillStyle = bg
      ctx.globalAlpha = 0.14
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.globalAlpha = elapsed > DURATION - 1200 ? Math.max(0, (DURATION - elapsed) / 1200) : 1
      ctx.font = `${size}px "JetBrains Mono Variable", monospace`
      columns.forEach((y, i) => {
        const char = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!
        ctx.fillStyle = Math.random() > 0.96 ? '#ffffff' : accent
        ctx.fillText(char, i * size, y * size)
        columns[i] = y * size > canvas.height && Math.random() > 0.975 ? 0 : y + 1
      })
      if (elapsed > DURATION) onDone()
    }
    frame = requestAnimationFrame(draw)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDone()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', onKey)
    }
  }, [onDone])

  return <canvas ref={ref} aria-hidden="true" onClick={onDone} className="fixed inset-0 z-[75] cursor-pointer bg-bg/30" />
}
