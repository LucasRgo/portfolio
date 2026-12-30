import { Motion } from '@/components/motion/Motion'
import type { FxName } from '@/components/terminal/commands'
import { TerminalDock } from '@/components/terminal/TerminalDock'
import type { MediaItem } from '@/content/media'
import type { Toast } from './FxContext'
import { MatrixRain } from './MatrixRain'
import { MediaViewer } from './MediaViewer'
import { Toasts } from './Toasts'
import { Train } from './Train'

interface Props {
  terminal: { open: boolean; command?: string; key: number }
  onTerminalClose: () => void
  media: { items: MediaItem[]; index: number }
  onMediaIndex: (index: number) => void
  onMediaClose: () => void
  effect: FxName | null
  onEffectDone: () => void
  toasts: Toast[]
  onDismiss: (id: number) => void
}

/** Tudo o que abre por cima da página. Vem à parte, na primeira vez que algo precisa aparecer. */
export default function Overlays({ terminal, onTerminalClose, media, onMediaIndex, onMediaClose, effect, onEffectDone, toasts, onDismiss }: Props) {
  return (
    <Motion>
      <TerminalDock key={terminal.key} open={terminal.open} command={terminal.command} onClose={onTerminalClose} />
      <MediaViewer items={media.items} index={media.index} onIndex={onMediaIndex} onClose={onMediaClose} />
      {effect === 'matrix' && <MatrixRain onDone={onEffectDone} />}
      {effect === 'sl' && <Train onDone={onEffectDone} />}
      <Toasts toasts={toasts} onDismiss={onDismiss} />
    </Motion>
  )
}
