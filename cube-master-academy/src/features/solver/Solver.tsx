import { useEffect, useReducer, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apply, scramble, solved, type State } from '../../engines/core/cube'
import { tokens, type Face } from '../../engines/core/notation'
import Cube3D, { colors } from '../simulator/Cube3D'
import { reduce, start } from '../simulator/session'

const faces: Face[] = ['U', 'R', 'F', 'D', 'L', 'B']
const place: Record<Face, string> = { U: '1 / 2', L: '2 / 1', F: '2 / 2', R: '2 / 3', B: '2 / 4', D: '3 / 2' }

export default function Solver() {
  const { t } = useTranslation()
  const [n, setN] = useState(3)
  const [input, setInput] = useState<State>(solved(3))
  const [color, setColor] = useState<Face>('U')
  const [solution, setSolution] = useState<string[] | null>(null)
  const [status, setStatus] = useState('')
  const [speed, setSpeed] = useState(4)
  const [s, send] = useReducer(reduce, 3, start)
  const worker = useRef<Worker | null>(null)
  const stop = () => { worker.current?.terminate(); worker.current = null }
  useEffect(() => stop, [])

  const edit = (next: State, size = n) => { stop(); setN(size); setInput(next); setSolution(null); setStatus('') }
  const run = () => {
    setStatus('solver.working')
    worker.current ??= new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    worker.current.onerror = () => { stop(); setStatus('solver.invalid') }
    worker.current.onmessage = (e: MessageEvent<{ solution?: string }>) => {
      const result = e.data.solution
      if (result === undefined) return setStatus('solver.invalid')
      send({ type: 'load', cube: input })
      setSolution(tokens(result))
      setStatus('')
    }
    worker.current.postMessage(input)
  }
  const button = (label: string, onClick: () => void, disabled = false) => (
    <button className="card px-3 py-2 disabled:opacity-40" onClick={onClick} disabled={disabled}>{label}</button>
  )
  const index = s.done.length
  const busy = s.queue.length > 0

  return (
    <section className="grid gap-3">
      <div className="flex gap-2">
        {[2, 3, 4, 5].map((size) => (
          <button key={size} className={`card px-4 py-2 ${n === size ? 'active' : ''}`} onClick={() => edit(solved(size), size)}>{size}x{size}</button>
        ))}
      </div>
      <p>{t('solver.help')}</p>
      <div className="flex gap-2">
        {faces.map((f) => (
          <button key={f} aria-label={f} aria-pressed={color === f} onClick={() => setColor(f)}
            className="size-10 rounded-md border-2" style={{ background: colors[f], borderColor: color === f ? 'var(--ink)' : 'var(--line)' }}>
            {input.filter((c) => c === f).length}
          </button>
        ))}
      </div>
      <div className="grid max-w-md grid-cols-4 gap-2">
        {faces.map((face, fi) => (
          <div key={face} className="grid gap-0.5" style={{ gridArea: place[face], gridTemplateColumns: `repeat(${n}, 1fr)` }}>
            {input.slice(fi * n * n, (fi + 1) * n * n).map((c, i) => {
              const at = fi * n * n + i
              const center = n % 2 === 1 && i === (n * n - 1) / 2
              return <button key={at} aria-label={`${face}${i + 1}`} disabled={center} className="aspect-square rounded-sm border border-black"
                style={{ background: colors[c] }} onClick={() => edit(input.map((v, k) => (k === at ? color : v)))} />
            })}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {button(t('sim.scramble'), () => edit(apply(solved(n), scramble(n))))}
        {button(t('sim.reset'), () => edit(solved(n)))}
        {button(t('solver.solve'), run, status === 'solver.working')}
      </div>
      {status && <p role="status">{t(status)}</p>}
      {solution && (
        <>
          <div className="card h-80 touch-none">
            <Cube3D key={n} n={n} cube={s.cube} move={s.queue[0]?.move} id={s.count} running speed={speed} onDone={() => send({ type: 'commit' })} />
          </div>
          <p>{index} / {solution.length}</p>
          <label>{t('sim.speed')} <input type="range" min={1} max={20} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} /></label>
          <p className="flex flex-wrap gap-2 font-mono">
            {solution.slice(Math.max(0, index - 10), index + 30).map((m, i) => <span key={i} className={i === Math.min(index, 10) ? 'active' : ''}>{m}</span>)}
          </p>
          <div className="flex flex-wrap gap-2">
            {button(t('solver.prev'), () => send({ type: 'undo' }), busy || index === 0)}
            {button(t('solver.next'), () => send({ type: 'play', alg: solution[index] }), busy || index === solution.length)}
            {button(t('sim.play'), () => send({ type: 'play', alg: solution.slice(index).join(' ') }), busy || index === solution.length)}
            {button(t('sim.pause'), () => send({ type: 'stop' }), !busy)}
          </div>
        </>
      )}
    </section>
  )
}
