import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { sections } from '../app/sections'
import { useSettings } from '../storage/settings'

const face = ['#009e60', '#ffd500', '#c41e3a', '#fff', '#0051ba', '#ff5800', '#ffd500', '#009e60', '#fff']

export function Dashboard() {
  const { t } = useTranslation()
  return (
    <>
      <div className="flex flex-wrap items-center gap-6 pb-8">
        <div aria-hidden className="grid grid-cols-3 gap-1 rounded-xl bg-black p-2">
          {face.map((c, i) => <span key={i} className="size-9 rounded-md" style={{ background: c }} />)}
        </div>
        <div>
          <h1 className="text-3xl font-bold">{t('title')}</h1>
          <p>Learn Every Cube. Master Every Move.</p>
        </div>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {sections.map(([id, phase]) => (
          <li key={id}>
            <Link to={`/${id}`} className="card block p-4">
              <b>{t(`nav.${id}`)}</b>
              <div className="text-sm opacity-70">{id === 'simulator' || id === 'solver' ? t('ready') : t('soon', { phase })}</div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

export function ComingSoon({ id, phase }: { id: string; phase: number }) {
  const { t } = useTranslation()
  return (
    <section className="card p-5">
      <h1 className="text-2xl font-bold">{t(`nav.${id}`)}</h1>
      <p>{t('soon', { phase })}</p>
      <Link to="/" className="underline">{t('back')}</Link>
    </section>
  )
}

export function Settings() {
  const { t } = useTranslation()
  const { lang, theme, setLang, toggleTheme } = useSettings()
  return (
    <section className="card grid gap-4 p-5">
      <h1 className="text-2xl font-bold">{t('nav.settings')}</h1>
      <label>{t('language')}{' '}
        <select className="card p-2" value={lang} onChange={(e) => setLang(e.target.value as 'km' | 'en')}>
          <option value="km">ខ្មែរ</option>
          <option value="en">English</option>
        </select>
      </label>
      <label>
        <input type="checkbox" checked={theme === 'dark'} onChange={toggleTheme} /> {t('dark')}
      </label>
    </section>
  )
}
