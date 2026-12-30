import type { ReactNode } from 'react'
import { HOST } from '@/content/host'
import { Face } from './Face'
import { Typed } from './Typed'

/** Janela de terminal da marca: barra com a logo e o caminho. */
export function Win({ path, typing = true, aside, className = '', children }: { path: string; typing?: boolean; aside?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`es-win ${className}`}>
      <div className="es-bar">
        <Face />
        <Typed text={path} since={typing ? undefined : -9999} />
        {aside}
      </div>
      {children}
    </div>
  )
}

export function Prompt({ children, user = `lucas@${HOST}`, since }: { children: string; user?: string; since?: number }) {
  return (
    <p className="es-prompt">
      <span>{user}:~$</span> <Typed text={children} after={700} since={since} />
    </p>
  )
}
