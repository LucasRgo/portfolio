/**
 * Marcador de conteudo pendente. Tudo que usa fill() aparece no site com destaque
 * tracejado e e listado por `npm run todo`.
 */
export const PLACEHOLDER_TAG = 'PREENCHER'

export function fill(hint?: string): string {
  return hint ? `[${PLACEHOLDER_TAG}: ${hint}]` : `[${PLACEHOLDER_TAG}]`
}

export const PLACEHOLDER_PATTERN = /\[PREENCHER(?::[^\]]*)?\]/g

export function hasPlaceholder(text: string): boolean {
  return new RegExp(PLACEHOLDER_PATTERN.source).test(text)
}

/** Quebra o texto em partes normais e marcadores, para renderizar com destaque. */
export function splitPlaceholders(text: string): Array<{ text: string; placeholder: boolean }> {
  const parts: Array<{ text: string; placeholder: boolean }> = []
  let last = 0
  for (const match of text.matchAll(new RegExp(PLACEHOLDER_PATTERN.source, 'g'))) {
    const start = match.index ?? 0
    if (start > last) parts.push({ text: text.slice(last, start), placeholder: false })
    parts.push({ text: match[0], placeholder: true })
    last = start + match[0].length
  }
  if (last < text.length) parts.push({ text: text.slice(last), placeholder: false })
  return parts
}
