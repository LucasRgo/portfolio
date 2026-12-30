import { CLASSIC_HOME } from './home'
import { m, useScroll, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { TerminalFace } from '@/components/brand/TerminalFace'
import { Close, Menu } from '@/components/ui/icons'
import { useFx } from '@/fx/useFx'
import { LanguageSwitcher } from '@/i18n/LanguageSwitcher'
import { useLocale } from '@/i18n/useLocale'
import { ThemePicker } from '@/theme/ThemePicker'

const TRACKED = ['agents', 'projects', 'sommelier', 'stack', 'freelance', 'testimonials', 'lab', 'certs', 'contact']

/** Seção visível agora, para o `pwd` do cabeçalho. */
function useCurrentSection(pathname: string): string {
  const [section, setSection] = useState('')
  useEffect(() => {
    setSection('')
    if (pathname !== CLASSIC_HOME || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setSection(entry.target.id)
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    const els = TRACKED.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
    els.forEach((el) => io.observe(el))
    const top = document.getElementById('top')
    const topIo = new IntersectionObserver(([entry]) => entry?.isIntersecting && setSection(''), { rootMargin: '-45% 0px -50% 0px' })
    if (top) topIo.observe(top)
    return () => {
      io.disconnect()
      topIo.disconnect()
    }
  }, [pathname])
  if (pathname.startsWith('/projects/')) return pathname.slice(1)
  if (pathname === '/resume') return 'resume.pdf'
  return section
}

export function Header() {
  const { t } = useLocale()
  const { pathname } = useLocation()
  const fx = useFx()
  const [open, setOpen] = useState(false)
  const section = useCurrentSection(pathname)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 })

  useEffect(() => setOpen(false), [pathname])

  const links = [
    { href: '#agents', label: t.nav.agents },
    { href: '#projects', label: t.nav.projects },
    { href: '#sommelier', label: t.nav.sommelier },
    { href: '#stack', label: t.nav.stack },
    { href: '#contact', label: t.nav.contact },
  ]

  const linkClass = 'rounded px-1 font-mono text-sm text-muted transition-colors hover:text-fg'

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5">
        <Link to={CLASSIC_HOME} className="flex min-w-0 items-center gap-2.5 rounded font-mono text-sm text-fg" aria-label={`Lucas R. Goveia, ${t.nav.home}`}>
          <TerminalFace className="size-7 shrink-0 text-accent" blink />
          <span className="truncate">
            lucas<span className="text-muted">@</span>goveia<span className="text-muted">:</span>
            <span className="text-info">~{section ? `/${section}` : ''}</span>
          </span>
        </Link>

        <nav aria-label={t.nav.label} className="hidden lg:block">
          <ul className="flex items-center gap-5">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={`${linkClass} ${section === link.href.slice(1) ? 'text-accent' : ''}`}>
                  <span className="text-accent/70">./</span>
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <Link to="/resume" className={linkClass} aria-current={pathname === '/resume' ? 'page' : undefined}>
                <span className="text-accent/70">./</span>
                {t.nav.resume}
              </Link>
            </li>
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fx.openTerminal()}
            aria-label={t.nav.terminal}
            title={t.nav.terminalHint}
            className="group flex items-center gap-1.5 rounded-md border border-line px-2 py-1 font-mono text-xs text-muted transition-colors hover:border-accent/60 hover:text-accent"
          >
            <span className="text-accent">&gt;_</span>
            <kbd className="hidden rounded border border-line px-1 text-[10px] sm:inline">`</kbd>
          </button>
          <LanguageSwitcher />
          <ThemePicker className="hidden sm:flex" />
          <button
            type="button"
            className="rounded-md border border-line p-1.5 text-muted hover:text-fg lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t.nav.closeMenu : t.nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <Close size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <m.div
        aria-hidden="true"
        className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-accent shadow-[0_0_10px_var(--accent)]"
        style={{ scaleX: progress }}
      />

      {open && (
        <nav id="mobile-nav" aria-label={t.nav.label} className="border-t border-line bg-bg lg:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-3">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={() => setOpen(false)} className={`${linkClass} block py-2`}>
                  <span className="text-accent/70">./</span>
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <Link to="/resume" className={`${linkClass} block py-2`}>
                <span className="text-accent/70">./</span>
                {t.nav.resume}
              </Link>
            </li>
            <li className="pt-2">
              <ThemePicker />
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}
