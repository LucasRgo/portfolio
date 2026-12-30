import type { ReactNode } from 'react'
import { HOST } from '@/components/terminal/commands'
import { Face } from './Face'
import { Typed } from './Typed'

/** Janela de terminal da marca: barra com a logo e o caminho. */
export function Win({ path, typing = true, aside, className = '', children }: { path: string; typing?: boolean; aside?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`es-win ${className}`}>
      <div className="es-bar">
        <Face />
        <Typed text={path} on={typing} />
        {aside}
      </div>
      {children}
    </div>
  )
}

export function Prompt({ children, user = `lucas@${HOST}` }: { children: string; user?: string }) {
  return (
    <p className="es-prompt">
      <span>{user}:~$</span> <Typed text={children} after={700} />
    </p>
  )
}
