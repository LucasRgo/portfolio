function channel(value: number): number {
  const c = value / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const full = clean.length === 3 ? [...clean].map((c) => c + c).join('') : clean
  const n = Number.parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex)
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

/** Razao de contraste WCAG 2.x entre duas cores hex. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/** Extrai as paletas dos blocos [data-theme='id'] { --token: #hex; } do css. */
export function parseThemeCss(css: string): Record<string, Record<string, string>> {
  const result: Record<string, Record<string, string>> = {}
  const block = /([^{}]+)\{([^}]*)\}/g
  for (const match of css.matchAll(block)) {
    const selector = match[1] ?? ''
    const body = match[2] ?? ''
    const ids = [...selector.matchAll(/data-theme=['"]([\w-]+)['"]/g)].map((m) => m[1]!)
    if (ids.length === 0) continue
    const vars: Record<string, string> = {}
    for (const decl of body.matchAll(/--([\w-]+)\s*:\s*(#[0-9a-fA-F]{3,6})/g)) {
      vars[decl[1]!] = decl[2]!
    }
    for (const id of ids) result[id] = { ...result[id], ...vars }
  }
  return result
}
