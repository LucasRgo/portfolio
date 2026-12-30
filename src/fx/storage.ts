/** localStorage/sessionStorage podem estar bloqueados (modo privado, previews): tudo em try/catch. */
export function readStore(kind: 'local' | 'session', key: string): string | null {
  try {
    return (kind === 'local' ? window.localStorage : window.sessionStorage).getItem(key)
  } catch {
    return null
  }
}

export function writeStore(kind: 'local' | 'session', key: string, value: string): void {
  try {
    ;(kind === 'local' ? window.localStorage : window.sessionStorage).setItem(key, value)
  } catch {
    // Sem persistencia: vale ate recarregar.
  }
}
