import { useTranslation } from 'react-i18next'
import { NavLink, Outlet } from 'react-router'
import { sections } from '../app/sections'
import { useSettings } from '../storage/settings'

export default function Layout() {
  const { t } = useTranslation()
  const { lang, theme, setLang, toggleTheme } = useSettings()
  const ids = ['home', 'puzzles', ...sections.map(([id]) => id), 'settings']
  return (
    <div className="mx-auto max-w-4xl px-4 pb-10">
      <header className="flex flex-wrap items-center gap-2 py-3">
        <strong className="mr-auto text-lg">Cube Master Academy</strong>
        <button className="card px-3 py-2" onClick={() => setLang(lang === 'km' ? 'en' : 'km')}>
          {lang === 'km' ? 'English' : 'ខ្មែរ'}
        </button>
        <button className="card px-3 py-2" onClick={toggleTheme}>
          {t(theme === 'light' ? 'dark' : 'light')}
        </button>
      </header>
      <nav className="flex gap-1 overflow-x-auto border-b border-[var(--line)]">
        {ids.map((id) => (
          <NavLink key={id} end to={id === 'home' ? '/' : `/${id}`}
            className={({ isActive }) => `shrink-0 px-3 py-2 ${isActive ? 'active' : ''}`}>
            {t(`nav.${id}`)}
          </NavLink>
        ))}
      </nav>
      <main className="pt-6"><Outlet /></main>
    </div>
  )
}
