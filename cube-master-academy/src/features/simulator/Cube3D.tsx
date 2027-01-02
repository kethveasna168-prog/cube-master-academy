import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import type { Group } from 'three'
import { layerOf, stickers, type State } from '../../engines/core/cube'
import { parseMove } from '../../engines/core/notation'

export const colors = { U: '#ffffff', R: '#c41e3a', F: '#009e60', D: '#ffd500', L: '#ff5800', B: '#0051ba' }
type Props = { n: number; cube: State; move?: string; running: boolean; speed: number; id: number; onDone: () => void }

function Turning({ axis, angle, running, speed, onDone, children }: {
  axis: 'x' | 'y' | 'z'; angle: number; running: boolean; speed: number; onDone: () => void; children: ReactNode
}) {
  const ref = useRef<Group>(null)
  const progress = useRef(0)
  useFrame((_, delta) => {
    if (!running || progress.current >= 1 || !ref.current) return
    progress.current = Math.min(1, progress.current + Math.min(delta, 0.05) * speed)
    ref.current.rotation[axis] = angle * progress.current
    if (progress.current === 1) onDone()
  })
  return <group ref={ref}>{children}</group>
}

export default function Cube3D({ n, cube, move, running, speed, id, onDone }: Props) {
  const turn = move ? parseMove(move, n) : null
  const line = Array.from({ length: n }, (_, i) => 2 * i - (n - 1))
  const parts: { at: number[]; node: ReactNode }[] = []
  for (const x of line) for (const y of line) for (const z of line)
    parts.push({ at: [x, y, z], node: (
      <mesh key={`c${x},${y},${z}`} position={[x / 2, y / 2, z / 2]}>
        <boxGeometry args={[0.98, 0.98, 0.98]} />
        <meshBasicMaterial color="#111111" />
      </mesh>
    ) })
  stickers(n).forEach((p, i) => {
    const size = p.map((v) => (Math.abs(v) === n ? 0.03 : 0.86)) as [number, number, number]
    parts.push({ at: p, node: (
      <mesh key={`s${i}`} position={[p[0] / 2, p[1] / 2, p[2] / 2]}>
        <boxGeometry args={size} />
        <meshBasicMaterial color={colors[cube[i]]} />
      </mesh>
    ) })
  })
  const inTurn = (at: number[]) => !!turn && turn.layers.includes(layerOf(at['xyz'.indexOf(turn.axis)], n))
  return (
    <Canvas camera={{ position: [n * 1.25, n * 1.15, n * 1.6], fov: 45 }} dpr={[1, 2]}>
      {parts.filter((p) => !inTurn(p.at)).map((p) => p.node)}
      {turn && (
        <Turning key={id} axis={turn.axis} angle={(turn.turns === 3 ? 1 : -turn.turns) * (Math.PI / 2)}
          running={running} speed={speed} onDone={onDone}>
          {parts.filter((p) => inTurn(p.at)).map((p) => p.node)}
        </Turning>
      )}
      <OrbitControls enablePan={false} minDistance={n * 1.5} maxDistance={n * 4} />
    </Canvas>
  )
}
