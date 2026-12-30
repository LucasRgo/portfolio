import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { CLASSIC_HOME } from '@/components/layout/home'
import { Layout } from '@/components/layout/Layout'
import { Deep } from '@/versions/espaco/Deep'
import { CaseStudy } from '@/pages/CaseStudy'
import { Home } from '@/pages/Home'
import { NotFound } from '@/pages/NotFound'
import { Resume } from '@/pages/Resume'

// A página principal; carrega à parte para os cases abrirem leves.
const Viagem = lazy(() => import('@/versions/viagem/Viagem'))
// Outras direções visuais, fora dos links do site.
const Nave = lazy(() => import('@/versions/nave/Nave'))
const Aurora = lazy(() => import('@/versions/aurora/Aurora'))
const Hq = lazy(() => import('@/versions/hq/Hq'))

const dark = <div className="min-h-svh bg-black" />

/** Endereço que a Viagem tinha antes de virar a principal. */
function ToHome() {
  return <Navigate to={{ pathname: '/', hash: useLocation().hash }} replace />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route index element={<Suspense fallback={dark}><Viagem /></Suspense>} />
      <Route path="v/viagem" element={<ToHome />} />
      <Route path="v/nave" element={<Suspense fallback={dark}><Nave /></Suspense>} />
      <Route path="v/aurora" element={<Suspense fallback={dark}><Aurora /></Suspense>} />
      <Route path="v/hq" element={<Suspense fallback={dark}><Hq /></Suspense>} />
      <Route element={<Layout />}>
        <Route path={CLASSIC_HOME} element={<Home />} />
      </Route>
      <Route element={<Deep />}>
        <Route path="projects/:slug" element={<CaseStudy />} />
        <Route path="resume" element={<Resume />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
