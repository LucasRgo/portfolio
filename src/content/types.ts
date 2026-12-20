import type { L10n } from '@/i18n/locale'

export type { L10n }

/** Mesmo texto nos dois idiomas (nomes proprios, tecnologias). */
export const same = (text: string): L10n => ({ pt: text, en: text })

export type StatusTone = 'live' | 'building' | 'plan'

export interface Fact {
  label: L10n
  value: L10n
}

export interface Decision {
  title: L10n
  body: L10n
}

export type Media =
  | { kind: 'youtube'; id: string; start?: number; poster: string; alt: L10n }
  | { kind: 'image'; src: string; alt: L10n }
  | { kind: 'gallery'; images: Array<{ src: string; alt: L10n }> }

export interface CaseStudy {
  problem: L10n<string[]>
  architecture: L10n<string[]>
  role: L10n<string[]>
  decisions: Decision[]
  result: L10n<string[]>
}

/* ---------- Diagramas de arquitetura (SVG gerado a partir destes dados) ---------- */

export type NodeKind = 'actor' | 'service' | 'ai' | 'data' | 'queue' | 'external'

export interface DiagramNode {
  id: string
  /** Use \n para quebrar linha. */
  label: L10n
  detail?: L10n
  kind: NodeKind
  x: number
  y: number
  w: number
  h: number
  /** Destaca o que foi responsabilidade minha. */
  mine?: boolean
}

export interface DiagramEdge {
  from: string
  to: string
  label?: L10n
  dashed?: boolean
  both?: boolean
}

export interface DiagramGroup {
  id: string
  label: L10n
  x: number
  y: number
  w: number
  h: number
}

export interface Diagram {
  width: number
  height: number
  title: L10n
  /** Resumo em texto para leitores de tela e para quem prefere ler. */
  summary: L10n
  nodes: DiagramNode[]
  edges: DiagramEdge[]
  groups?: DiagramGroup[]
}

/* ---------- Projetos ---------- */

export interface Project {
  slug: string
  name: L10n
  aka?: L10n
  org: L10n
  category: L10n
  status?: { tone: StatusTone; label: L10n }
  summary: L10n
  role: L10n
  facts?: Fact[]
  highlights?: L10n[]
  stack: string[]
  /** Projeto com dados internos: mostra o aviso de confidencialidade. */
  confidential?: boolean
  media?: Media
  diagram?: Diagram
  links?: Array<{ label: L10n; href: string }>
  caseStudy?: CaseStudy
}

export interface SideProject {
  slug: string
  name: L10n
  summary: L10n
  stack: string[]
  /** Unica metrica permitida aqui: verificavel pelo cliente. */
  metric?: L10n
  media?: Media
  href?: string
}

export interface LabEntry {
  slug: string
  name: L10n
  summary: L10n
  stack: string[]
  href?: string
}
