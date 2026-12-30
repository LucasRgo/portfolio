import { TerminalFace } from '@/components/brand/TerminalFace'
import { useFx } from '@/fx/useFx'
import { useLocale } from '@/i18n/useLocale'

export function Footer() {
  const { t } = useLocale()
  const fx = useFx()
  return (
    <footer className="border-t border-line bg-surface/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 font-mono text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <TerminalFace className="size-6 text-accent" />
          <span>
            © {new Date().getFullYear()} Lucas R. Goveia · {t.footer.built}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" onClick={() => fx.openTerminal('help')} className="hover:text-accent">
            {t.footer.hint}
          </button>
          <span title={t.footer.secret} className="cursor-help tracking-widest text-line select-none hover:text-muted">
            ↑↑↓↓←→←→BA
          </span>
        </div>
      </div>
    </footer>
  )
}
