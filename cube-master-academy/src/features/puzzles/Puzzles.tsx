import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { DoubleSide, Quaternion, Vector3, type Group } from 'three'
import { applyPoly, inverse, puzzle, scramblePoly, solvedPoly, type Move, type Name, type V } from '../../engines/poly/poly'
import { solvePoly } from '../../engines/poly/solve'

const palette: Record<Name, string[]> = {
  pyraminx: ['#009e60', '#c41e3a', '#0051ba', '#ffd500'],
  skewb: ['#ffffff', '#c41e3a', '#009e60', '#ffd500', '#ff5800', '#0051ba'],
}

function Polygon({ points, color, onClick }: { points: V[]; color: string; onClick?: () => void }) {
  const flat = new Float32Array(points.slice(2).flatMap((p, i) => [...points[0], ...points[i + 1], ...p]))
  return (
    <mesh onClick={onClick && ((e) => { e.stopPropagation(); if (e.delta < 5) onClick() })}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[flat, 3]} /></bufferGeometry>
      <meshBasicMaterial color={color} side={DoubleSide} />
    </mesh>
  )
}

function Turning({ move, onDone, children }: { move: Move; onDone: () => void; children: ReactNode }) {
  const ref = useRef<Group>(null)
  const progress = useRef(0)
  useFrame((_, delta) => {
    if (progress.current >= 1 || !ref.current) return
    progress.current = Math.min(1, progress.current + Math.min(delta, 0.05) * 3)
    ref.current.quaternion.copy(new Quaternion().setFromAxisAngle(new Vector3(...move.axis), move.angle * progress.current))
    if (progress.current === 1) onDone()
  })
  return <group ref={ref}>{children}</group>
}

export default function Puzzles() {
  const { t } = useTranslation()
  const [name, setName] = useState<Name>('pyraminx')
  const [cube, setCube] = useState<string>(solvedPoly('pyraminx'))
  const [color, setColor] = useState(0)
  const [queue, setQueue] = useState<string[]>([])
  const [solution, setSolution] = useState<string[]>([])
  const [index, setIndex] = useState(0)
  const [count, setCount] = useState(0)
  const [error, setError] = useState(false)
  const { stickers, moves } = puzzle(name)
  const move = queue[0] ? moves[queue[0]] : null
  const busy = queue.length > 0
  const blank = cube.includes('-')

  const set = (next: string) => { setCube(next); setQueue([]); setSolution([]); setIndex(0); setError(false); setCount((c) => c + 1) }
  const done = () => {
    const m = queue[0]
    setCube(applyPoly(name, cube, m))
    if (solution.length) setIndex(m === solution[index] ? index + 1 : index - 1)
    setQueue(queue.slice(1))
    setCount(count + 1)
  }
  const solve = () => {
    try { const s = solvePoly(name, cube).split(' ').filter(Boolean); setSolution(s); setIndex(0); setError(false) }
    catch { setError(true) }
  }
  const draw = (moving: boolean) => stickers.map((s, i) => {
    if ((!!move && move.perm[i] !== i) !== moving) return null
    const top = s.points.map((p) => p.map((v, k) => (s.center[k] + (v - s.center[k]) * 0.88) * 1.01) as V)
    return (
      <group key={i}>
        <Polygon points={s.points} color="#111111" />
        <Polygon points={top} color={cube[i] === '-' ? '#5b667d' : palette[name][Number(cube[i])]}
          onClick={() => { if (!busy) set(cube.slice(0, i) + color + cube.slice(i + 1)) }} />
      </group>
    )
  })
  const button = (label: string, onClick: () => void, disabled = false) => (
    <button key={label} className="card min-w-12 px-3 py-2 disabled:opacity-40" onClick={onClick} disabled={disabled}>{label}</button>
  )
  return (
    <section className="grid gap-3">
      <div className="flex gap-2">
        {(['pyraminx', 'skewb'] as Name[]).map((p) => (
          <button key={p} className={`card px-4 py-2 ${p === name ? 'active' : ''}`} onClick={() => { setName(p); setColor(0); set(solvedPoly(p)) }}>
            {p === 'skewb' ? 'Skewb' : 'Pyraminx'}
          </button>
        ))}
      </div>
      <p>{t(`poly.${name}`)}</p>
      <div className="card h-80 touch-none sm:h-96">
        <Canvas key={name} camera={{ position: name === 'skewb' ? [2.6, 2.3, 3.4] : [0, 2, 9], fov: 45 }} dpr={[1, 2]}>
          {draw(false)}
          {move && <Turning key={count} move={move} onDone={done}>{draw(true)}</Turning>}
          <OrbitControls enablePan={false} />
        </Canvas>
      </div>
      <div className="flex justify-center gap-2">
        {palette[name].map((c, i) => (
          <button key={c} aria-label={c} aria-pressed={i === color} onClick={() => setColor(i)} className="size-11 rounded-full border-4"
            style={{ background: c, borderColor: i === color ? 'var(--accent)' : 'var(--line)' }} />
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {Object.keys(moves).map((m) => button(m, () => { setSolution([]); setQueue([m]) }, busy))}
      </div>
      <div className="flex flex-wrap gap-2">
        {button(t('poly.blank'), () => set('-'.repeat(stickers.length)))}
        {button(t('sim.scramble'), () => set(applyPoly(name, solvedPoly(name), scramblePoly(name))))}
        {button(t('sim.reset'), () => set(solvedPoly(name)))}
        {button(t('solver.solve'), solve, busy || blank)}
      </div>
      {error && <p role="alert">{t('solver.invalid')}</p>}
      {solution.length > 0 && (
        <>
          <p className="flex flex-wrap gap-2 font-mono">{solution.map((m, i) => <span key={i} className={i === index ? 'active' : ''}>{m}</span>)}</p>
          <div className="flex gap-2">
            {button(t('solver.prev'), () => setQueue([inverse(solution[index - 1])]), busy || index === 0)}
            {button(t('solver.next'), () => setQueue([solution[index]]), busy || index === solution.length)}
            {button(t('sim.play'), () => setQueue(solution.slice(index)), busy || index === solution.length)}
          </div>
        </>
      )}
    </section>
  )
}
