import { useEffect, useReducer, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { apply, scramble, solved, type State } from '../../engines/core/cube'
import { tokens, type Face } from '../../engines/core/notation'
import Cube3D, { colors } from '../simulator/Cube3D'
import { reduce, start } from '../simulator/session'
import FaceEditor from './FaceEditor'

const faces: Face[] = ['U', 'R', 'F', 'D', 'L', 'B']
const order: Face[] = ['F', 'R', 'B', 'L', 'U', 'D']
const above: Record<Face, Face> = { F: 'U', R: 'U', B: 'U', L: 'U', U: 'B', D: 'F' }
const empty = (n: number): (Face | null)[] => Array<Face | null>(6 * n * n).fill(null)

export default function Solver() {
  const { t } = useTranslation()
  const [n, setN] = useState(3)
  const [input, setInput] = useState<(Face | null)[]>(() => empty(3))
  const [color, setColor] = useState<Face>('U')
  const [face, setFace] = useState<Face>('F')
  const [solution, setSolution] = useState<string[] | null>(null)
  const [status, setStatus] = useState('')
  const [speed, setSpeed] = useState(4)
  const [s, send] = useReducer(reduce, 3, start)
  const worker = useRef<Worker | null>(null)
  const stop = () => { worker.current?.terminate(); worker.current = null }
  useEffect(() => stop, [])

  const move = (step: number) => setFace(order[(order.indexOf(face) + step + 6) % 6])
  // Cube 3x3/5x5/7x7៖ កណ្ដាលមុខនីមួយៗ កំណត់ថាពណ៌ណាជារបស់មុខណា ដូច្នេះកាន់ទិសណាក៏បាន
  const centerOf = (f: Face) => (n % 2 === 1 ? input['URFDLB'.indexOf(f) * n * n + (n * n - 1) / 2] : f)
  const normalized = () => {
    const map = new Map(faces.map((f) => [centerOf(f), f]))
    return input.map((c) => map.get(c) ?? c) as State
  }
  const edit = (next: readonly (Face | null)[], size = n) => { stop(); setN(size); setInput([...next]); setSolution(null); setStatus('') }
  const run = () => {
    setStatus('solver.working')
    worker.current ??= new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    worker.current.onerror = () => { stop(); setStatus('solver.invalid') }
    worker.current.onmessage = (e: MessageEvent<{ solution?: string }>) => {
      const result = e.data.solution
      if (result === undefined) return setStatus('solver.invalid')
      send({ type: 'load', cube: input as State })
      setSolution(tokens(result))
      setStatus('')
    }
    worker.current.postMessage(normalized())
  }
  const button = (label: string, onClick: () => void, disabled = false) => (
    <button className="card px-3 py-2 disabled:opacity-40" onClick={onClick} disabled={disabled}>{label}</button>
  )
  const index = s.done.length
  const busy = s.queue.length > 0

  return (
    <section className="grid gap-3">
      <div className="flex flex-wrap gap-2">
        {[2, 3, 4, 5, 6, 7].map((size) => (
          <button key={size} className={`card px-4 py-2 ${n === size ? 'active' : ''}`} onClick={() => edit(empty(size), size)}>{size}x{size}</button>
        ))}
      </div>
      <p>{t('solver.help')}</p>
      <p className="text-center font-bold">{t('solver.face')} {order.indexOf(face) + 1}/6: {t(`side.${face}`)}{centerOf(above[face]) && ` · ${t('solver.top')}: ${t(`color.${centerOf(above[face])}`)}`}</p>
      <div className="card h-80 sm:h-96">
        <FaceEditor n={n} input={input} face={face} onPaint={(at) => edit(input.map((v, k) => (k === at ? color : v)))} />
      </div>
      <div className="flex justify-center gap-2">
        {faces.map((f) => (
          <button key={f} aria-label={t(`color.${f}`)} aria-pressed={color === f} onClick={() => setColor(f)}
            className="size-12 rounded-full border-4 text-black" style={{ background: colors[f], borderColor: color === f ? 'var(--accent)' : 'var(--line)' }}>
            <span className="rounded bg-white/80 px-1 text-xs">{input.filter((c) => c === f).length}</span>
          </button>
        ))}
      </div>
      <div className="flex justify-center gap-2">
        {button(t('solver.prev'), () => move(-1))}
        {button(t('solver.next'), () => move(1))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {button(t('sim.scramble'), () => edit(apply(solved(n), scramble(n))))}
        {button(t('sim.reset'), () => edit(empty(n)))}
        {button(t('solver.solve'), run, status === 'solver.working' || input.includes(null))}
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
