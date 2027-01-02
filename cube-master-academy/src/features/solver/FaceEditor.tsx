// មុខ Cube 3D ម្តងមួយ៖ ចុចលើប្រអប់ ដើម្បីដាក់ពណ៌
import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Euler, Quaternion, type Group } from 'three'
import { stickers } from '../../engines/core/cube'
import type { Face } from '../../engines/core/notation'
import { colors } from '../simulator/Cube3D'

const turn: Record<Face, [number, number, number]> = {
  F: [0, 0, 0], R: [0, -Math.PI / 2, 0], B: [0, Math.PI, 0], L: [0, Math.PI / 2, 0], U: [Math.PI / 2, 0, 0], D: [-Math.PI / 2, 0, 0],
}
type Props = { n: number; input: (Face | null)[]; face: Face; onPaint: (index: number) => void }

function Body({ n, input, face, onPaint }: Props) {
  const ref = useRef<Group>(null)
  const target = new Quaternion().setFromEuler(new Euler(...turn[face]))
  useFrame((_, delta) => { ref.current?.quaternion.slerp(target, Math.min(1, delta * 8)) })
  const front = 'URFDLB'.indexOf(face)
  return (
    <group ref={ref} scale={3 / n}>
      <mesh>
        <boxGeometry args={[n - 0.02, n - 0.02, n - 0.02]} />
        <meshBasicMaterial color="#0d1220" />
      </mesh>
      {stickers(n).map((p, i) => (
        <mesh key={i} position={[p[0] / 2, p[1] / 2, p[2] / 2]}
          onClick={(e) => { e.stopPropagation(); if (Math.floor(i / (n * n)) === front) onPaint(i) }}>
          <boxGeometry args={p.map((v) => (Math.abs(v) === n ? 0.04 : 0.9)) as [number, number, number]} />
          <meshBasicMaterial color={input[i] ? colors[input[i]!] : '#5b667d'} />
        </mesh>
      ))}
    </group>
  )
}

export default function FaceEditor(props: Props) {
  return (
    <Canvas camera={{ position: [0, 0, 7], fov: 34 }} dpr={[1, 2]}>
      <Body key={props.n} {...props} />
    </Canvas>
  )
}
