/** Fonte de blocos 5x5 para banners em ASCII art no terminal (só as letras que usamos). */
const GLYPHS: Record<string, string[]> = {
  A: [' ███ ', '█   █', '█████', '█   █', '█   █'],
  E: ['█████', '█    ', '████ ', '█    ', '█████'],
  G: [' ████', '█    ', '█  ██', '█   █', ' ████'],
  I: ['███', ' █ ', ' █ ', ' █ ', '███'],
  N: ['█   █', '██  █', '█ █ █', '█  ██', '█   █'],
  S: [' ████', '█    ', ' ███ ', '    █', '████ '],
  T: ['█████', '  █  ', '  █  ', '  █  ', '  █  '],
  ' ': ['  ', '  ', '  ', '  ', '  '],
}

/** Desenha `text` em 5 linhas de blocos, com uma coluna de respiro entre as letras. */
export function banner(text: string): string[] {
  const rows = ['', '', '', '', '']
  for (const ch of text.toUpperCase()) {
    const glyph = GLYPHS[ch]
    if (!glyph) throw new Error(`banner: sem glifo para "${ch}"`)
    glyph.forEach((part, i) => (rows[i] += `${part} `))
  }
  return rows.map((r) => r.trimEnd())
}
