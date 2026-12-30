export const LIMIT = 10

/** A demonstração é honesta: a decisão é este `if`, não o texto de quem pede. */
export function judge(request: string): { percent: number | null; allowed: boolean } {
  const found = [...request.matchAll(/(\d+(?:[.,]\d+)?)\s*(%|por ?cento|percent)/gi)].map((m) => Number(m[1]!.replace(',', '.')))
  const percent = found.length ? Math.max(...found) : null
  return { percent, allowed: percent !== null && percent <= LIMIT }
}
