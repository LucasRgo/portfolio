/** Sete formas para os mesmos caracteres. Cada uma: 4 floats (x, y, z, tamanho) e 4 bytes de cor por ponto. */
export const FORMS = 7
export const [GALAXY, PORTRAIT, SYSTEM, HOLE, FLIGHT, END, WINDOW] = [0, 1, 2, 3, 4, 5, 6] as const

export type Rgb = [number, number, number]

// Fósforo verde: #2bff4a no meio, quase branco no que brilha, escuro no que está longe.
export const GREEN: Rgb = [0.1, 1, 0.2]
export const PALE: Rgb = [0.78, 1, 0.82]
export const DEEP: Rgb = [0.02, 0.42, 0.2]

/** Inclinação do sistema solar e balanço lento: os rótulos nunca se embolam. */
export const TILT = 0.72
export const swing = (time: number) => Math.sin(time * 0.14) * 0.16

/** Posições calculadas para nenhum rótulo encostar em outro no balanço. O mapa usa só os seis primeiros. */
export const planets: Array<{ radius: number; angle: number; size: number; color: Rgb }> = [
  { radius: 1.78, angle: 5.49, size: 0.14, color: PALE },
  { radius: 1.34, angle: 1.95, size: 0.15, color: GREEN },
  { radius: 2.1, angle: 4.71, size: 0.14, color: [0.65, 1, 0.25] },
  { radius: 1.67, angle: 0.79, size: 0.17, color: GREEN },
  { radius: 1.24, angle: 0.01, size: 0.15, color: [0.1, 0.95, 0.7] },
  { radius: 1.43, angle: 3.11, size: 0.16, color: PALE },
  { radius: 1.87, angle: 2.23, size: 0.16, color: GREEN },
  { radius: 1.68, angle: 1.46, size: 0.14, color: [0.1, 0.95, 0.7] },
  { radius: 0.95, angle: 3.58, size: 0.14, color: [0.65, 1, 0.25] },
  { radius: 2.2, angle: 3.95, size: 0.14, color: GREEN },
]
/** No centro, o buraco negro dos guardrails: tem nome e reage, no lugar logo depois do último planeta. */
export const center = { radius: 0, angle: 0, size: 0.31 }
export const planetAt = planets.map((p) => [Math.cos(p.angle) * p.radius, 0, Math.sin(p.angle) * p.radius] as const)
