import type { Diagram } from '@/content/types'

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

type Shape = Pick<Diagram, 'width' | 'height' | 'nodes' | 'groups' | 'tall'>

/** O mesmo diagrama de pé, para caber legível no celular: o que corria para a direita passa a descer. */
export function upright<T extends Shape>(diagram: T): T {
  const { tall } = diagram
  if (tall) {
    const put = <B extends Box & { id: string }>(b: B): B => {
      const [x, y, w, h] = tall.at[b.id] ?? [b.x, b.y, b.w, b.h]
      return { ...b, x, y, w, h }
    }
    return { ...diagram, width: tall.width, height: tall.height, nodes: diagram.nodes.map(put), groups: diagram.groups?.map(put) }
  }
  const centers = diagram.nodes.map((n) => {
    // De pé, a letra miúda cresce, e a caixa cresce com ela.
    const letters = Math.max(n.detail?.pt.length ?? 0, n.detail?.en.length ?? 0)
    return { n: { ...n, w: Math.max(n.w, letters * 6 + 14) }, x: n.y + n.h / 2, y: n.x + n.w / 2 }
  })
  const fits = (sx: number, sy: number) =>
    centers.every((a, i) =>
      centers.slice(i + 1).every((b) => Math.abs(a.x - b.x) * sx >= (a.n.w + b.n.w) / 2 + 12 || Math.abs(a.y - b.y) * sy >= (a.n.h + b.n.h) / 2 + 28),
    )
  let best = { sx: 2.4, sy: 1.4, cost: Infinity }
  for (let sx = 0.8; sx < 2.4; sx += 0.05)
    for (let sy = 0.5; sy < 1.4; sy += 0.05) {
      const cost = diagram.height * sx * 3 + diagram.width * sy
      if (cost < best.cost && fits(sx, sy)) best = { sx, sy, cost }
    }
  const nodes = centers.map(({ n, x, y }) => ({ ...n, x: x * best.sx - n.w / 2, y: y * best.sy - n.h / 2 }))
  const groups = diagram.groups?.map((g) => {
    const inside = nodes.filter((_, i) => {
      const { x, y } = centers[i]!
      return y > g.x && y < g.x + g.w && x > g.y && x < g.y + g.h
    })
    const x = Math.min(...inside.map((n) => n.x)) - 10
    const y = Math.min(...inside.map((n) => n.y)) - 32
    return { ...g, x, y, w: Math.max(...inside.map((n) => n.x + n.w)) + 10 - x, h: Math.max(...inside.map((n) => n.y + n.h)) + 14 - y }
  })
  const all = [...nodes, ...(groups ?? [])]
  const left = Math.min(...all.map((b) => b.x)) - 6
  const top = Math.min(...all.map((b) => b.y)) - 14
  const move = <B extends Box>(b: B) => ({ ...b, x: b.x - left, y: b.y - top })
  return {
    ...diagram,
    nodes: nodes.map(move),
    groups: groups?.map(move),
    width: Math.max(...all.map((b) => b.x + b.w)) - left + 6,
    height: Math.max(...all.map((b) => b.y + b.h)) - top + 6,
  }
}

/** Ponto na borda de `from` na direção do centro de `to`, recuado `gap` px. */
export function anchor(from: Box, to: Box, gap = 4): [number, number] {
  const cx = from.x + from.w / 2
  const cy = from.y + from.h / 2
  const dx = to.x + to.w / 2 - cx
  const dy = to.y + to.h / 2 - cy
  if (dx === 0 && dy === 0) return [cx, cy]
  const sx = dx === 0 ? Number.POSITIVE_INFINITY : from.w / 2 / Math.abs(dx)
  const sy = dy === 0 ? Number.POSITIVE_INFINITY : from.h / 2 / Math.abs(dy)
  const k = Math.min(sx, sy)
  const len = Math.hypot(dx, dy)
  return [cx + dx * k + (dx / len) * gap, cy + dy * k + (dy / len) * gap]
}
