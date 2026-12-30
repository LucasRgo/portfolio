import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { HOST } from '@/components/terminal/commands'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useLocale } from '@/i18n/useLocale'

export interface Option {
  id: string
  command: string
  label: string
  run: () => void
}

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

/** A navegação da nave: um prompt de verdade. Clicar abre o autocompletar; digitar filtra; Enter vai. */
export function Command({ options, current }: { options: Option[]; current: string }) {
  const { l } = useLocale()
  const reduced = usePrefersReducedMotion()
  const input = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [pick, setPick] = useState(0)
  const [typed, setTyped] = useState(0)
  const command = options.find((o) => o.id === current)?.command ?? ''
  const shown = reduced ? command.length : Math.min(typed, command.length)

  useEffect(() => {
    if (reduced || typed >= command.length) return
    const id = window.setTimeout(() => setTyped(typed + 1), 38)
    return () => window.clearTimeout(id)
  }, [typed, command, reduced])

  const query = plain(text)
  const found = options.filter((o) => plain(`${o.command} ${o.label} ${o.id}`).includes(query))
  const active = found[Math.min(pick, found.length - 1)]

  const start = () => {
    setText('')
    setPick(Math.max(0, options.findIndex((o) => o.id === current)))
    setOpen(true)
  }
  const run = (option: Option) => {
    setOpen(false)
    setTyped(0)
    input.current?.blur()
    option.run()
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false)
      input.current?.blur()
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const step = e.key === 'ArrowDown' ? 1 : -1
      if (found.length) setPick((Math.min(pick, found.length - 1) + step + found.length) % found.length)
    } else if (e.key === 'Enter' && active) {
      e.preventDefault()
      run(active)
    }
  }

  return (
    <nav className="nv-command" aria-label={l({ pt: 'Linha de comando', en: 'Command line' })}>
      <label className="nv-line">
        <span className="nv-user">
          <span>lucas@{HOST}:</span>~$
        </span>
        <input
          ref={input}
          role="combobox"
          aria-label={l({ pt: 'Para onde ir', en: 'Where to go' })}
          aria-expanded={open}
          aria-controls="nv-options"
          aria-autocomplete="list"
          aria-activedescendant={open && active ? `nv-${active.id}` : undefined}
          // No celular a lista basta: o teclado cobriria metade da tela.
          inputMode={window.matchMedia?.('(pointer: coarse)').matches ? 'none' : 'text'}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={open ? text : command.slice(0, shown)}
          style={{ width: open ? '22ch' : `${Math.max(1, shown)}ch` }}
          onFocus={start}
          onBlur={() => setOpen(false)}
          onChange={(e) => {
            setText(e.target.value)
            setPick(0)
          }}
          onKeyDown={onKey}
        />
        {!open && <i aria-hidden="true" className="cursor-blink" />}
        {!open && (
          <span className="nv-comment" aria-hidden="true">
            {l({ pt: '# clique aqui para navegar', en: '# click here to navigate' })}
          </span>
        )}
      </label>
      {open && (
        <ul id="nv-options" role="listbox" aria-label={l({ pt: 'Destinos', en: 'Destinations' })} className="nv-options">
          {found.map((o) => (
            // O teclado é tratado no input, que mantém o foco (padrão combobox).
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events
            <li
              key={o.id}
              id={`nv-${o.id}`}
              role="option"
              aria-selected={o === active}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => run(o)}
            >
              <b>{o.command}</b>
              <span>{o.label}</span>
            </li>
          ))}
          {!found.length && (
            <li role="presentation" className="nv-missing">
              {l({ pt: 'comando não encontrado', en: 'command not found' })}: {text}
            </li>
          )}
        </ul>
      )}
    </nav>
  )
}
