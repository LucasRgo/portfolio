import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Providers } from '@/Providers'
import type { Locale } from '@/i18n/locale'
import { AppRoutes, preload } from '@/routes'

// As páginas chegam antes, como em produção (main.tsx); os testes não esperam a rede.
await Promise.all([...['/', '/projects', '/#x', '/resume', '/about', '/nada', '/v/classica'].map(preload), import('@/fx/Overlays')])

/** Renderiza o app inteiro numa rota, com idioma escolhido. */
export function renderApp(path = '/', locale: Locale = 'en') {
  return render(
    <Providers locale={locale} theme="sommelier">
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </Providers>,
  )
}
