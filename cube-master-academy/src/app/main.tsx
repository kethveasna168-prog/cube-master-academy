import { lazy, StrictMode, Suspense, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router'
import i18n from './i18n'
import './index.css'
import { sections } from './sections'
import Layout from '../layouts/Layout'
import { ComingSoon, Dashboard, Settings } from '../pages/Pages'
import { useSettings } from '../storage/settings'

const Simulator = lazy(() => import('../features/simulator/Simulator'))

const Solver = lazy(() => import('../features/solver/Solver'))

const Puzzles = lazy(() => import('../features/puzzles/Puzzles'))

function App() {
  const { lang, theme } = useSettings()
  useEffect(() => {
    i18n.changeLanguage(lang)
    document.documentElement.lang = lang
    document.documentElement.dataset.theme = theme
  }, [lang, theme])
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="settings" element={<Settings />} />
          <Route path="puzzles" element={<Suspense fallback="…"><Puzzles /></Suspense>} />
          <Route path="solver" element={<Suspense fallback="…"><Solver /></Suspense>} />
          <Route path="simulator" element={<Suspense fallback="…"><Simulator /></Suspense>} />
          {sections.filter(([id]) => id !== 'simulator' && id !== 'solver').map(([id, phase]) => (
            <Route key={id} path={id} element={<ComingSoon id={id} phase={phase} />} />
          ))}
          <Route path="*" element={<Dashboard />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
