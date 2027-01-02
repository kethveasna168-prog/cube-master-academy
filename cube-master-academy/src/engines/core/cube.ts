import { type Axis, type Face, parseMove, tokens } from './notation'

/** State: ពណ៌ sticker តាមលំដាប់មុខ U R F D L B */
export type State = readonly Face[]
type Vec = [number, number, number]

const order: Face[] = ['U', 'R', 'F', 'D', 'L', 'B']

// ទីតាំង sticker នីមួយៗ (មើលមុខចំពីមុខ ពីលើ-ឆ្វេង ទៅក្រោម-ស្តាំ)
export function stickers(n: number): Vec[] {
  const at: Record<Face, (a: number, b: number) => Vec> = {
    U: (r, c) => [c, n, r], R: (r, c) => [n, -r, -c], F: (r, c) => [c, -r, n],
    D: (r, c) => [c, -n, -r], L: (r, c) => [-n, -r, c], B: (r, c) => [-c, -r, -n],
  }
  const line = Array.from({ length: n }, (_, i) => 2 * i - (n - 1))
  return order.flatMap((f) => line.flatMap((r) => line.map((c) => at[f](r, c))))
}

const rotate: Record<Axis, (v: Vec) => Vec> = {
  x: ([x, y, z]) => [x, z, -y],
  y: ([x, y, z]) => [-z, y, x],
  z: ([x, y, z]) => [y, -x, z],
}

export function solved(n: number): State {
  if (!Number.isInteger(n) || n < 2 || n > 7) throw new Error('Size must be 2–7')
  return order.flatMap((f) => Array<Face>(n * n).fill(f))
}

export const sizeOf = (s: State) => Math.round(Math.sqrt(s.length / 6))

export function apply(state: State, alg: string): State {
  const n = sizeOf(state)
  const pos = stickers(n)
  const index = new Map(pos.map((p, i) => [p.join(), i]))
  let cur = state
  for (const token of tokens(alg)) {
    const { axis, turns, layers } = parseMove(token, n)
    const a = 'xyz'.indexOf(axis)
    const next = [...cur]
    pos.forEach((p, i) => {
      const coord = Math.max(1 - n, Math.min(n - 1, p[a]))
      const layer = (n - 1 - coord) / 2 + 1
      if (!layers.includes(layer)) return
      let q = p
      for (let t = 0; t < turns; t++) q = rotate[axis](q)
      next[index.get(q.join())!] = cur[i]
    })
    cur = next
  }
  return cur
}

export function isSolved(s: State): boolean {
  const size = sizeOf(s) ** 2
  return s.every((c, i) => c === s[i - (i % size)])
}

/** Scramble បែប random-move (មិនមែន random-state តាមស្តង់ដារប្រកួតទេ) */
export function scramble(n: number, length = n === 2 ? 11 : 20 * (n - 2), random = Math.random): string {
  const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)]
  const result: string[] = []
  let last = -1
  while (result.length < length) {
    const axis = pick([0, 1, 2])
    if (axis === last) continue
    last = axis
    const face = pick([['R', 'L'], ['U', 'D'], ['F', 'B']][axis])
    const depth = 1 + Math.floor(random() * Math.floor(n / 2))
    const move = depth === 1 ? face : `${depth > 2 ? depth : ''}${face}w`
    result.push(move + pick(['', "'", '2']))
  }
  return result.join(' ')
}

/** ស្រទាប់របស់កូអរដោនេ (1 = ខាងវិជ្ជមាននៃអ័ក្ស) */
export const layerOf = (coord: number, n: number) => (n - 1 - Math.max(1 - n, Math.min(n - 1, coord))) / 2 + 1
