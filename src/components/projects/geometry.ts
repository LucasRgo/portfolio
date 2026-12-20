export interface Box {
  x: number
  y: number
  w: number
  h: number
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
