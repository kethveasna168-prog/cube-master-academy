// Pyraminx និង Skewb៖ sticker ជារូបពហុកោណ ការវិលគណនាពីធរណីមាត្រ
export type V = [number, number, number]
export type Name = 'pyraminx' | 'skewb'
export type Sticker = { points: V[]; face: number; center: V }
export type Move = { axis: V; angle: number; perm: number[] }

const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const mix = (pts: V[], w = pts.map(() => 1 / pts.length)) => [0, 1, 2].map((k) => pts.reduce((s, p, i) => s + p[k] * w[i], 0)) as V
const unit = (a: V) => a.map((x) => x / Math.hypot(...a)) as V
export function rotate(v: V, u: V, t: number): V {
  const c = Math.cos(t), s = Math.sin(t), d = dot(u, v) * (1 - c)
  const x: V = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  return v.map((p, i) => p * c + x[i] * s + u[i] * d) as V
}

function build(name: Name) {
  const stickers: Sticker[] = []
  const add = (face: number, points: V[]) => stickers.push({ face, points, center: mix(points) })
  const moves: Record<string, Move> = {}
  const turn = (id: string, axis: V, angle: number, inside: (c: V) => boolean) => {
    const perm = stickers.map((_, i) => i)
    stickers.forEach((s, i) => {
      if (!inside(s.center)) return
      const to = rotate(s.center, axis, angle)
      perm[stickers.findIndex((o) => Math.hypot(o.center[0] - to[0], o.center[1] - to[1], o.center[2] - to[2]) < 0.01)] = i
    })
    return (moves[id] = { axis, angle, perm })
  }
  const both = (id: string, axis: V, inside: (c: V) => boolean) => {
    turn(id, axis, (-2 * Math.PI) / 3, inside)
    turn(`${id}'`, axis, (2 * Math.PI) / 3, inside)
  }
  if (name === 'pyraminx') {
    const r2 = Math.SQRT2, r6 = Math.sqrt(6)
    const vertex: Record<string, V> = { U: [0, 3, 0], L: [-r6, -1, r2], R: [r6, -1, r2], B: [0, -1, -2 * r2] }
    // មុខ៖ F, R, L, D
    for (const [face, names] of ['ULR', 'URB', 'UBL', 'LBR'].entries()) {
      const [a, b, c] = [...names].map((n) => vertex[n])
      const at = (i: number, j: number) => mix([a, b, c], [(3 - i - j) / 3, i / 3, j / 3])
      for (let i = 0; i < 3; i++) for (let j = 0; i + j < 3; j++) {
        add(face, [at(i, j), at(i + 1, j), at(i, j + 1)])
        if (i + j < 2) add(face, [at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)])
      }
    }
    for (const [id, v] of Object.entries(vertex)) {
      const axis = unit(v)
      both(id, axis, (c) => dot(c, axis) > 1 / 3)
      both(id.toLowerCase(), axis, (c) => dot(c, axis) > 5 / 3)
    }
  } else {
    // មុខ៖ U R F D L B
    const faces: [V, V, V][] = [
      [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
      [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
    ]
    faces.forEach(([n, x, y], face) => {
      const at = (i: number, j: number) => n.map((v, k) => v + x[k] * i + y[k] * j) as V
      add(face, [at(1, 0), at(0, 1), at(-1, 0), at(0, -1)])
      for (const [i, j] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) add(face, [at(i, j), at(i, 0), at(0, j)])
    })
    // notation តាម WCA (ជ្រុង UFR នៅនឹង)
    const corners: Record<string, V> = { R: [1, -1, -1], U: [-1, 1, -1], L: [-1, -1, 1], B: [-1, -1, -1] }
    for (const [id, v] of Object.entries(corners)) both(id, unit(v), (c) => dot(c, v) > 0)
  }
  return { stickers, moves }
}

const cache: Partial<Record<Name, ReturnType<typeof build>>> = {}
export const puzzle = (name: Name) => (cache[name] ??= build(name))
export const solvedPoly = (name: Name) => puzzle(name).stickers.map((s) => String(s.face)).join('')
const permute = (s: string, p: number[]) => p.map((i) => s[i]).join('')
export const applyPoly = (name: Name, state: string, alg: string) =>
  alg.split(' ').filter(Boolean).reduce((s, m) => permute(s, puzzle(name).moves[m].perm), state)
export const isSolvedPoly = (name: Name, s: string) =>
  puzzle(name).stickers.every((a, i) => s[i] === s[puzzle(name).stickers.findIndex((b) => b.face === a.face)])
export const inverse = (m: string) => (m.endsWith("'") ? m.slice(0, -1) : `${m}'`)

export function scramblePoly(name: Name, length = 12, random = Math.random) {
  const ids = Object.keys(puzzle(name).moves)
  const out: string[] = []
  while (out.length < length) {
    const m = ids[Math.floor(random() * ids.length)]
    if (out.at(-1)?.[0] !== m[0]) out.push(m)
  }
  return out.join(' ')
}
