import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { TerminalFace } from '@/components/brand/TerminalFace'
import { Close, Menu } from '@/components/ui/icons'
import { LanguageSwitcher } from '@/i18n/LanguageSwitcher'
import { useLocale } from '@/i18n/useLocale'
import { ThemePicker } from '@/theme/ThemePicker'

export function Header() {
  const { t } = useLocale()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => setOpen(false), [pathname])

  const links = [
    { href: '/#projects', label: t.nav.projects },
    { href: '/#stack', label: t.nav.stack },
    { href: '/#lab', label: t.nav.lab },
    { href: '/#contact', label: t.nav.contact },
  ]

  const linkClass = 'rounded px-1 font-mono text-sm text-muted transition-colors hover:text-fg'

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5">
        <Link to="/" className="flex items-center gap-2.5 rounded font-mono text-sm text-fg" aria-label={`Lucas R. Goveia, ${t.nav.home}`}>
          <TerminalFace className="size-7 text-accent" blink />
          <span>
            lucas<span className="text-muted">@</span>goveia
          </span>
        </Link>

        <nav aria-label={t.nav.label} className="hidden md:block">
          <ul className="flex items-center gap-5">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={linkClass}>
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
          <LanguageSwitcher />
          <ThemePicker className="hidden sm:flex" />
          <button
            type="button"
            className="rounded-md border border-line p-1.5 text-muted hover:text-fg md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t.nav.closeMenu : t.nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <Close size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label={t.nav.label} className="border-t border-line bg-bg md:hidden">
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
