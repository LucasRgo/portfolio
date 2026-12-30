import { useEffect, useState } from 'react'
import { Reveal } from '@/components/motion/Reveal'
import { buttonGhost, buttonPrimary } from '@/components/ui/button'
import { FileDown } from '@/components/ui/icons'
import { useFx } from '@/fx/useFx'
import { format } from '@/i18n/ui'
import { useLocale } from '@/i18n/useLocale'
import { whenIdle } from '@/onDemand'
import { Typed } from '@/versions/espaco/Typed'

const FILES = { pt: '/resume/lucas-r-goveia-pt.pdf', en: '/resume/lucas-r-goveia-en.pdf' } as const

export function Resume() {
  const { locale, t } = useLocale()
  const fx = useFx()
  const current = FILES[locale]
  // O leitor de PDF do navegador é pesado: entra depois do texto e dos botões.
  const [reader, setReader] = useState(false)
  useEffect(() => whenIdle(() => setReader(true)), [])

  useEffect(() => {
    // O aviso espera a página se mostrar, e o primeiro gesto de quem lê.
    const read = () => fx.unlock('reader')
    const gestures = ['scroll', 'pointerdown', 'keydown'] as const
    gestures.forEach((name) => window.addEventListener(name, read, { once: true, passive: true }))
    const previous = document.title
    document.title = `${t.resume.title} · Lucas R. Goveia`
    return () => {
      gestures.forEach((name) => window.removeEventListener(name, read))
      document.title = previous
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t])

  return (
    <section aria-labelledby="resume-title">
      <div className="ca-open">
        <p className="font-mono text-sm text-muted">
          <span className="text-accent">$</span> <Typed text="cat resume.pdf" />
        </p>
        <h1 id="resume-title">
          <Typed text={t.resume.title} opening />
        </h1>
        <p className="ca-lead">
          <Typed text={t.resume.lead} after={300} />
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <a href={FILES.pt} target="_blank" rel="noopener noreferrer" className={locale === 'pt' ? buttonPrimary : buttonGhost}>
            <FileDown size={16} />
            {format(t.resume.download, { lang: 'PT' })}
          </a>
          <a href={FILES.en} target="_blank" rel="noopener noreferrer" className={locale === 'en' ? buttonPrimary : buttonGhost}>
            <FileDown size={16} />
            {format(t.resume.download, { lang: 'EN' })}
          </a>
        </div>
      </div>

      <Reveal className="ca-paper">
        <div className="terminal-glow overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="flex items-center gap-2 border-b border-line bg-elevated/70 px-4 py-2 font-mono text-xs text-muted">
            <span className="size-2.5 rounded-full bg-danger/80" />
            <span className="size-2.5 rounded-full bg-warn/80" />
            <span className="size-2.5 rounded-full bg-accent/80" />
            <span className="ml-2 truncate">{current}</span>
          </div>
          {!reader && <div className="h-[80vh]" />}
          {reader && <object data={current} type="application/pdf" aria-label={t.resume.viewerLabel} className="h-[80vh] w-full bg-bg">
            <p className="p-6 text-muted">
              {t.resume.fallback}{' '}
              <a href={current} target="_blank" rel="noopener noreferrer" className="text-accent underline">
                {current.split('/').pop()}
              </a>
            </p>
          </object>}
        </div>
      </Reveal>
    </section>
  )
}
