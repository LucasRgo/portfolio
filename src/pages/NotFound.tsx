import { Link, useLocation } from 'react-router-dom'
import { format } from '@/i18n/ui'
import { useLocale } from '@/i18n/useLocale'

export function NotFound() {
  const { t } = useLocale()
  const { pathname } = useLocation()
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-3xl flex-col justify-center gap-4 px-5 py-24 font-mono">
      <p className="text-muted">
        <span className="text-accent">$</span> cd {pathname}
      </p>
      <h1 className="text-2xl text-danger">{format(t.terminal.noSuchDir, { dir: pathname })}</h1>
      <Link to="/" className="text-accent underline underline-offset-4">
        cd ~
      </Link>
    </section>
  )
}
