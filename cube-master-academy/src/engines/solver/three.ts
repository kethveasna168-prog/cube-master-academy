// Solver 3x3 តាមវិធី two-phase របស់ Kociemba
import { apply, solved, type State } from '../core/cube'

const CORNERS = [[8,9,20],[6,18,38],[0,36,47],[2,45,11],[29,26,15],[27,44,24],[33,53,42],[35,17,51]]
const EDGES = [[5,10],[7,19],[3,37],[1,46],[32,16],[28,25],[30,43],[34,52],[23,12],[21,41],[50,39],[48,14]]
const home = solved(3)
const FACES = ['U','R','F','D','L','B']
type Cubie = { cp: number[]; co: number[]; ep: number[]; eo: number[] }

function read(s: State, slots: number[][]) {
  const perm: number[] = [], ori: number[] = []
  for (const slot of slots) {
    const k = slot.length
    let found = false
    for (let p = 0; p < k * slots.length && !found; p++) {
      const j = Math.floor(p / k), o = p % k
      if (slots[j].every((f, t) => s[slot[(t + o) % k]] === home[f])) { perm.push(j); ori.push(o); found = true }
    }
    if (!found) throw new Error('invalid')
  }
  return { perm, ori }
}

const parity = (p: number[]) => p.reduce((sum, v, i) => sum + p.slice(i + 1).filter((w) => w < v).length, 0) % 2

export function toCubie(s: State): Cubie {
  const c = read(s, CORNERS), e = read(s, EDGES)
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
  const ok = s.length === 54 && [4,13,22,31,40,49].every((i) => s[i] === home[i])
    && new Set(c.perm).size === 8 && new Set(e.perm).size === 12
    && sum(c.ori) % 3 === 0 && sum(e.ori) % 2 === 0 && parity(c.perm) === parity(e.perm)
  if (!ok) throw new Error('invalid')
  return { cp: c.perm, co: c.ori, ep: e.perm, eo: e.ori }
}

const mul = (a: Cubie, m: Cubie): Cubie => ({
  cp: m.cp.map((j) => a.cp[j]), co: m.cp.map((j, i) => (a.co[j] + m.co[i]) % 3),
  ep: m.ep.map((j) => a.ep[j]), eo: m.ep.map((j, i) => (a.eo[j] + m.eo[i]) % 2),
})

function build() {
  const moves: Cubie[] = [], names: string[] = []
  for (const f of FACES) {
    const one = toCubie(apply(home, f))
    let m = one
    for (const suffix of ['', '2', "'"]) { moves.push(m); names.push(f + suffix); m = mul(m, one) }
  }
  const all = moves.map((_, i) => i)
  const two = [0, 1, 2, 9, 10, 11, 4, 7, 13, 16]
  const id = toCubie(home)
  // coordinate: BFS លើផ្នែកមួយនៃ state ដើម្បីបង្កើត move table
  const coord = (get: (c: Cubie) => number[], use: number[]) => {
    const index = new Map([[get(id).join(), 0]])
    const reps = [id]
    const table: number[][] = []
    for (let i = 0; i < reps.length; i++) {
      table[i] = []
      for (const m of use) {
        const next = mul(reps[i], moves[m])
        const key = get(next).join()
        let j = index.get(key)
        if (j === undefined) { j = reps.length; index.set(key, j); reps.push(next) }
        table[i][m] = j
      }
    }
    return { table, size: reps.length, of: (c: Cubie) => index.get(get(c).join())! }
  }
  type Coord = ReturnType<typeof coord>
  const prune = (a: Coord, b: Coord, use: number[]) => {
    const dist = new Int8Array(a.size * b.size).fill(-1)
    dist[0] = 0
    let frontier = [0]
    for (let d = 1; frontier.length; d++) {
      const next: number[] = []
      for (const v of frontier) for (const m of use) {
        const w = a.table[Math.floor(v / b.size)][m] * b.size + b.table[v % b.size][m]
        if (dist[w] < 0) { dist[w] = d; next.push(w) }
      }
      frontier = next
    }
    return (x: number, y: number) => dist[x * b.size + y]
  }
  const twist = coord((c) => c.co, all), flip = coord((c) => c.eo, all)
  const slice = coord((c) => c.ep.map((e) => (e >= 8 ? 1 : 0)), all)
  const cp = coord((c) => c.cp, two), ud = coord((c) => c.ep.slice(0, 8), two), sp = coord((c) => c.ep.slice(8), two)
  return { moves, names, all, two, twist, flip, slice, cp, ud, sp,
    h1: prune(twist, slice, all), h2: prune(flip, slice, all), h3: prune(cp, sp, two), h4: prune(ud, sp, two) }
}

let tables: ReturnType<typeof build> | undefined
const skip = (m: number, last: number) => {
  const f = Math.floor(m / 3), g = Math.floor(last / 3)
  return last >= 0 && (f === g || (f % 3 === g % 3 && f < g))
}

export function solve3(state: State, maxLength = 23): string {
  const start = toCubie(state)
  const t = (tables ??= build())
  const path: number[] = []

  const phase2 = (c: number, u: number, s: number, left: number): boolean => {
    if (Math.max(t.h3(c, s), t.h4(u, s)) > left) return false
    if (left === 0) return true
    for (const m of t.two) {
      if (skip(m, path.at(-1) ?? -1)) continue
      path.push(m)
      if (phase2(t.cp.table[c][m], t.ud.table[u][m], t.sp.table[s][m], left - 1)) return true
      path.pop()
    }
    return false
  }
  const phase1 = (tw: number, fl: number, sl: number, left: number): boolean => {
    if (Math.max(t.h1(tw, sl), t.h2(fl, sl)) > left) return false
    if (left === 0) {
      const mid = path.reduce((c, m) => mul(c, t.moves[m]), start)
      const c = t.cp.of(mid), u = t.ud.of(mid), s = t.sp.of(mid)
      for (let d = 0; d <= Math.min(12, maxLength - path.length); d++) if (phase2(c, u, s, d)) return true
      return false
    }
    for (const m of t.all) {
      if (skip(m, path.at(-1) ?? -1)) continue
      path.push(m)
      if (phase1(t.twist.table[tw][m], t.flip.table[fl][m], t.slice.table[sl][m], left - 1)) return true
      path.pop()
    }
    return false
  }
  const a = t.twist.of(start), b = t.flip.of(start), c = t.slice.of(start)
  for (let d = 0; d <= maxLength; d++) if (phase1(a, b, c, d)) return path.map((m) => t.names[m]).join(' ')
  throw new Error('not-found')
}
