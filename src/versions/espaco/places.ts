/** x, y (-1..1) e tamanho de cada forma na tela, na ordem de forms.ts. */
export type Places = number[]
/** Ao lado do texto no computador; acima dele no celular. */
export const WIDE: Places = [0.42, 0.04, 1, 0.42, 0, 1, 0.37, 0, 0.84, 0.34, 0.02, 0.98, 0, 0, 1, 0.5, 0.04, 0.92, 0, 0, 1]
export const TALL: Places = [0, 0.5, 0.4, 0, 0.36, 0.56, -0.05, 0.58, 0.33, 0, 0.5, 0.36, 0, 0, 1, 0, 0.52, 0.36, 0, 0, 1]
/** Celular baixo: menos céu, para sobrar tela ao texto. */
export const SHORT: Places = [0, 0.6, 0.28, 0, 0.36, 0.56, -0.05, 0.7, 0.26, 0, 0.62, 0.27, 0, 0, 1, 0, 0.64, 0.26, 0, 0, 1]
export const placesFor = (width: number, height: number) => [...(width / height < 0.9 || width < 900 ? (height < 760 ? SHORT : TALL) : WIDE)]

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
}
