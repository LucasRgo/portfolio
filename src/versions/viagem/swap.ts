/** A troca de projeto: quem escolhe é o Flight, quem desenha é o céu da viagem. */
export interface Swap {
  /** 0 na saída, 1 com a janela nova montada. */
  at: number
  /** De onde os caracteres saem. */
  from?: DOMRect
  /** Onde a janela está agora. */
  box?: DOMRect
  /** O projeto novo já está na página, do outro lado. */
  landed?: boolean
}
/** Parte da troca em que a janela antiga ainda se apaga. */
export const LEAVE = 0.16
/** Segundos da troca inteira. */
export const CROSS = 1.7
