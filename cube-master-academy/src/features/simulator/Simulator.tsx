import { useReducer, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { scramble } from '../../engines/core/cube'
import Cube3D from './Cube3D'
import { reduce, start } from './session'

export default function Simulator() {
  const { t } = useTranslation()
  const [s, send] = useReducer(reduce, 3, start)
  const [alg, setAlg] = useState("R U R' U'")
  const [speed, setSpeed] = useState(3)
  const busy = s.queue.length > 0
  const button = (label: string, onClick: () => void, disabled = false) => (
    <button key={label} className="card min-w-12 px-3 py-2 disabled:opacity-40" onClick={onClick} disabled={disabled}>{label}</button>
  )
  return (
    <section className="grid gap-3">
      <div className="flex gap-2">
        {[2, 3, 4, 5, 6, 7].map((n) => (
          <button key={n} className={`card px-4 py-2 ${s.n === n ? 'active' : ''}`} onClick={() => send({ type: 'reset', n })}>{n}x{n}</button>
        ))}
      </div>
      <div className="card h-80 touch-none sm:h-96">
        <Cube3D key={s.n} n={s.n} cube={s.cube} move={s.queue[0]?.move} id={s.count}
          running={!s.paused || s.step} speed={speed} onDone={() => send({ type: 'commit' })} />
      </div>
      <div className="flex flex-wrap gap-2">
        {['U', 'D', 'R', 'L', 'F', 'B'].flatMap((f) => (s.n > 3 ? [f, `${f}'`, `${f}w`, `${f}w'`] : [f, `${f}'`])).map((m) => button(m, () => send({ type: 'play', alg: m }), busy))}
      </div>
      <div className="flex flex-wrap gap-2">
        {button(t('sim.scramble'), () => send({ type: 'scramble', alg: scramble(s.n) }))}
        {button(t('sim.undo'), () => send({ type: 'undo' }), busy || !s.done.length)}
        {button(t('sim.redo'), () => send({ type: 'redo' }), busy || !s.undone.length)}
        {button(t('sim.reset'), () => send({ type: 'reset' }))}
      </div>
      <input className="card p-3" aria-label="Algorithm" value={alg} onChange={(e) => setAlg(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        {button(t('sim.play'), () => send({ type: 'play', alg }), busy)}
        {button(t(s.paused ? 'sim.resume' : 'sim.pause'), () => send({ type: 'pause' }))}
        {button(t('sim.step'), () => send({ type: 'step' }), !s.paused || !busy)}
        {button(t('sim.stop'), () => send({ type: 'stop' }), !busy)}
      </div>
      <label>{t('sim.speed')}{' '}
        <input type="range" min={1} max={8} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} />
      </label>
      {s.error && <p role="alert">{s.error}</p>}
    </section>
  )
}
