import { createContext } from 'react'
import type { FxName } from '@/components/terminal/commands'
import type { MediaItem } from '@/content/media'
import type { AchievementId } from './achievements'

export interface Toast {
  id: number
  title: string
  body: string
  tone?: 'accent' | 'info' | 'warn'
}

export interface FxContextValue {
  achievements: readonly AchievementId[]
  unlock: (id: AchievementId) => void
  toast: (toast: Omit<Toast, 'id'>) => void
  openMedia: (items: MediaItem[], index?: number) => void
  play: (name: FxName) => void
  /** Abre o terminal flutuante, opcionalmente ja rodando um comando. */
  openTerminal: (command?: string, via?: 'shortcut' | 'click') => void
  closeTerminal: () => void
  terminalOpen: boolean
  visitCase: (slug: string, total: number) => void
}

export const FxContext = createContext<FxContextValue | null>(null)
