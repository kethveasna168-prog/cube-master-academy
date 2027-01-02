// Solver 4x4–7x7: ១) កែ parity ២) ជ្រុង និងគែមកណ្ដាល ដោយ solver 3x3 ៣) គែមចំហៀង និង center ដោយ commutator (វិល ៣ ដុំ)
import { apply, solved, stickers, type State } from '../core/cube'
import { invertAlg, tokens } from '../core/notation'
import { solve3 } from './three'

type Triple = [number, number, number]
type Orbit = { pos: number[]; wing: boolean; cycles: Map<string, string[]> }

const canon = ([a, b, c]: Triple): Triple => (a < b && a < c ? [a, b, c] : b < c ? [b, c, a] : [c, a, b])

function build(n: number) {
  const points = stickers(n)
  const cubie = points.map((p) => p.map((v) => Math.max(1 - n, Math.min(n - 1, v))).join())
  const partner = points.map((_, i) => cubie.findIndex((c, j) => j !== i && c === cubie[i]))
  const gens: string[] = []
  for (const f of 'URFDLB') for (let d = 1; d <= Math.ceil(n / 2); d++) for (const s of ['', "'", '2']) gens.push(`${d > 1 ? d : ''}${f}${s}`)
  const ids = points.map((_, i) => i)
  const perms = gens.map((g) => apply(ids as never, g) as unknown as number[])

  const orbits: Orbit[] = []
  const owner = new Map<number, Orbit>()
  const used = new Set<number>()
  points.forEach((p, i) => {
    const inner = p.filter((v) => Math.abs(v) !== n).map(Math.abs)
    const onEdge = inner.filter((v) => v === n - 1).length
    if (used.has(i) || onEdge === 2 || inner.includes(0) && (onEdge === 1 || inner.every((v) => v === 0))) return
    const pos = [i]
    for (let k = 0; k < pos.length; k++) for (const q of perms) if (!pos.includes(q[pos[k]])) pos.push(q[pos[k]])
    const orbit: Orbit = { pos: [...pos].sort((a, b) => a - b), wing: onEdge === 1, cycles: new Map() }
    pos.forEach((x) => { used.add(x); owner.set(x, orbit); if (orbit.wing) used.add(partner[x]) })
    orbits.push(orbit)
  })

  // រក commutator [A B A', C] ដែលផ្លាស់ទីតែ ៣ ដុំ
  const inverse = gens.map((g) => gens.indexOf(invertAlg(g)))
  const queue: [Orbit, Triple][] = []
  const add = (o: Orbit, t: Triple, alg: () => string[]) => {
    const key = t.join()
    if (!o.cycles.has(key)) { o.cycles.set(key, alg()); queue.push([o, t]) }
  }
  for (let a = 0; a < gens.length; a++) for (let b = 0; b < gens.length; b++) for (let c = 0; c < gens.length; c++) {
    const seq = [a, b, inverse[a], c, a, inverse[b], inverse[a], inverse[c]]
    const moved: number[] = []
    const from = (i: number) => { for (let k = 7; k >= 0; k--) i = perms[seq[k]][i]; return i }
    for (let i = 0; i < ids.length && moved.length <= 6; i++) if (from(i) !== i) moved.push(i)
    if (moved.length !== 3 && moved.length !== 6) continue
    const x = moved.find((i) => owner.has(i))
    if (x === undefined) continue
    const o = owner.get(x)!
    if (moved.length !== (o.wing ? 6 : 3)) continue
    const z = from(x), y = from(z)
    if (x === y || y === z || x === z || from(y) !== x) continue
    if (o.wing && !moved.every((i) => [x, y, z].some((v) => v === i || partner[v] === i))) continue
    add(o, canon([x, y, z]), () => seq.map((g) => gens[g]))
  }
  // ពង្រីកដោយ setup move: g X g'
  for (let k = 0; k < queue.length; k++) {
    const [o, t] = queue[k]
    const alg = o.cycles.get(t.join())!
    perms.forEach((q, g) => add(o, canon([q[t[0]], q[t[1]], q[t[2]]]), () => [gens[g], ...alg, gens[inverse[g]]]))
  }
  return { points, partner, orbits }
}

const cache = new Map<number, ReturnType<typeof build>>()

const simplify = (moves: string[]) => {
  const out: [string, number][] = []
  for (const m of moves) {
    const [, base, s] = /^(.*?)(2|')?$/.exec(m)!
    const turns = s === '2' ? 2 : s ? 3 : 1
    const last = out.at(-1)
    if (last?.[0] !== base) out.push([base, turns])
    else if ((last[1] = (last[1] + turns) % 4) === 0) out.pop()
  }
  return out.map(([b, t]) => b + ['', '', '2', "'"][t]).join(' ')
}

export function solveBig(state: State, n: number): string {
  const { points, partner, orbits } = cache.get(n) ?? cache.set(n, build(n)).get(n)!
  const home = solved(n)
  const moves: string[] = []
  let cube = state
  const run = (alg: string[]) => { cube = apply(cube, alg.join(' ')); moves.push(...alg) }
  const id = (s: State, o: Orbit, i: number) => (o.wing ? s[i] + s[partner[i]] : s[i])

  for (const o of orbits) {
    const want = o.pos.map((i) => id(home, o, i)).sort().join()
    if (o.pos.map((i) => id(state, o, i)).sort().join() !== want) throw new Error('invalid')
  }
  // parity នៃគែមចំហៀងនីមួយៗ៖ វិល slice ខាងក្នុងដែលប្ដូរ parity របស់វា
  const odd = (s: State, o: Orbit) => {
    const order = o.pos.map((i) => o.pos.findIndex((j) => id(home, o, j) === id(s, o, i)))
    return order.reduce((sum, v, i) => sum + order.slice(i + 1).filter((w) => w < v).length, 0) % 2 === 1
  }
  for (const o of orbits.filter((o) => o.wing))
    for (let d = 2; d <= n / 2 && odd(cube, o); d++) if (!odd(apply(cube, `${d}R`), o)) run([`${d}R`])

  // Cube 3x3 តំណាង៖ ជ្រុង (និងគែមកណ្ដាលរបស់ 5x5)
  const where = new Map(points.map((p, i) => [p.join(), i]))
  const virtual = () => {
    const base = solved(3)
    return stickers(3).map((p, i) => {
      const at = where.get(p.map((v) => (Math.abs(v) === 3 ? Math.sign(v) * n : (v / 2) * (n - 1))).join())
      return at === undefined ? base[i] : cube[at]
    })
  }
  let outer: string
  try { outer = solve3(virtual()) } catch { run(['U']); outer = solve3(virtual()) }
  run(tokens(outer))

  for (const o of orbits) for (const i of o.pos) {
    const need = id(home, o, i), have = id(cube, o, i)
    if (need === have) continue
    const later = o.pos.filter((p) => p !== i)
    const wrong = later.filter((p) => id(cube, o, p) !== id(home, o, p))
    const j = wrong.find((p) => id(cube, o, p) === need)
    const k = wrong.find((p) => p !== j && id(home, o, p) === have) ??
      (o.wing ? wrong.find((p) => p !== j) : later.find((p) => p !== j && id(home, o, p) === have))
    const alg = j === undefined || k === undefined ? undefined : o.cycles.get(canon([j, i, k]).join())
    if (!alg) throw new Error('invalid')
    run(alg)
  }
  return simplify(moves)
}
