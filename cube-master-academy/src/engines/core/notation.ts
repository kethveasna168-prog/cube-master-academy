export type Face = 'U' | 'R' | 'F' | 'D' | 'L' | 'B'
export type Axis = 'x' | 'y' | 'z'
/** turns: ចំនួនបង្វិល 90° (1, 2, 3) · layers: ស្រទាប់ រាប់ពីមុខខាងវិជ្ជមាននៃអ័ក្ស */
export type Move = { axis: Axis; turns: number; layers: number[] }

const faces: Record<Face, [Axis, 1 | -1]> = {
  R: ['x', 1], L: ['x', -1], U: ['y', 1], D: ['y', -1], F: ['z', 1], B: ['z', -1],
}
const slices: Record<string, Face> = { M: 'L', E: 'D', S: 'F' }
const rotations: Record<string, Face> = { x: 'R', y: 'U', z: 'F' }
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)

export function parseMove(token: string, n: number): Move {
  const m = /^(\d*)([URFDLBurfdlbMESxyz])(w?)(2'|2|')?$/.exec(token)
  const bad = () => new Error(`Invalid move "${token}" for ${n}x${n}`)
  if (!m) throw bad()
  const [, num, letter, w, suffix = ''] = m
  let face: Face
  let from = 1
  let to = 1
  if (slices[letter] || rotations[letter]) {
    if (num || w || (slices[letter] && n < 3)) throw bad()
    face = slices[letter] ?? rotations[letter]
    from = slices[letter] ? 2 : 1
    to = slices[letter] ? n - 1 : n
  } else {
    face = letter.toUpperCase() as Face
    const wide = w === 'w' || letter !== face
    if (w && letter !== face) throw bad()
    if (wide) to = num ? Number(num) : 2
    else if (num) from = to = Number(num)
    if (from < 1 || to >= n) throw bad()
  }
  const [axis, sign] = faces[face]
  const quarter = suffix === "'" ? 3 : suffix ? 2 : 1
  return {
    axis,
    turns: sign === 1 ? quarter : (4 - quarter) % 4,
    layers: range(from, to).map((d) => (sign === 1 ? d : n + 1 - d)),
  }
}

export const tokens = (alg: string) => alg.trim().split(/\s+/).filter(Boolean)

export const invertAlg = (alg: string) =>
  tokens(alg)
    .reverse()
    .map((t) => (/2'?$/.test(t) ? t : t.endsWith("'") ? t.slice(0, -1) : `${t}'`))
    .join(' ')
