/** x, y (-1..1) e tamanho de cada forma na tela, na ordem de forms.ts. */
export type Places = number[]
/** Ao lado do texto no computador; acima dele no celular. */
export const WIDE: Places = [0.42, 0.04, 1, 0.42, 0, 1, 0.37, 0, 0.84, 0.34, 0.02, 0.98, 0, 0, 1, 0.6, 0, 1.06, 0, 0, 1]
export const TALL: Places = [0, 0.5, 0.4, 0, 0.36, 0.56, -0.05, 0.58, 0.33, 0, 0.66, 0.3, 0, 0, 1, 0, 0.6, 0.31, 0, 0, 1]
/** Computador estreito: os planetas recuam para os nomes deles caberem na tela. */
export const NARROW: Places = WIDE.map((v, i) => (i === 6 ? 0.3 : i === 8 ? 0.68 : v))
/** Celular baixo: menos céu, para sobrar tela ao texto. */
export const SHORT: Places = [0, 0.6, 0.28, 0, 0.36, 0.56, -0.05, 0.7, 0.26, 0, 0.77, 0.19, 0, 0, 1, 0, 0.78, 0.2, 0, 0, 1]
/** Celular bem baixo: os planetas e o buraco negro sobem para não ficar atrás dos títulos. */
export const TINY: Places = SHORT.map((v, i) => (i === 6 ? -0.25 : i === 7 ? 0.76 : i === 8 ? 0.2 : i === 10 ? 0.82 : i === 11 ? 0.14 : v))
/** Celular deitado: o céu de um lado, o texto do outro. */
export const LYING: Places = [0.5, 0, 0.9, 0, 0.36, 0.56, -0.58, 0, 0.72, -0.6, 0, 0.62, 0, 0, 1, 0.5, 0.3, 0.7, 0, 0, 1]
export const placesFor = (width: number, height: number) => [...(width < 900 && height < 500 && width > height ? LYING : width / height < 0.9 || width < 900 ? (height < 620 ? TINY : height < 760 ? SHORT : TALL) : width < 1200 ? NARROW : WIDE)]

export interface View {
  width: number
  height: number
  /** Segundos; parado em zero com prefers-reduced-motion. */
  time: number
  delta: number
}
export interface Pose {
  from: number
  to: number
  blend: number
  place: Places
  travel?: number
  light?: number
  /** Quanto cada planeta reage: 0 parado, 1 escolhido. */
  heat?: readonly number[]
  /** Quanto o céu inclina com o mouse; 0 mantém os rótulos cravados nos planetas. */
  sway?: number
  /** Inclinação do sistema solar; de pé, o mapa do celular vê as órbitas quase de cima. */
  tilt?: number
  /** Largura sobre altura da janela onde os caracteres pousam. */
  pane?: number
  /** Na troca de projeto (WINDOW para WINDOW): lugar, escala e proporção da janela seguinte. */
  goal?: readonly [number, number, number, number]
}
