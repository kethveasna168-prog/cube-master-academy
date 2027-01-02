import { applyPoly, inverse, isSolvedPoly, puzzle, rotate, solvedPoly, type Name, type V } from './poly'

function search(from: string, names: string[], name: Name, depth: number) {
  const seen = new Map([[from, '']])
  let frontier = [from]
  for (let d = 0; d < depth; d++) {
    const next: string[] = []
    for (const s of frontier) for (const m of names) {
      const n = applyPoly(name, s, m)
      if (!seen.has(n)) { seen.set(n, `${seen.get(s)} ${m}`); next.push(n) }
    }
    frontier = next
  }
  return seen
}

/** ទីតាំងសម្រេចរបស់ Skewb តាមទិសបង្វិលទាំង ២៤ */
function orientations() {
  const { stickers } = puzzle('skewb')
  const perms = ([[1, 0, 0], [0, 1, 0]] as V[]).map((axis) => stickers.map((s) => {
    const to = rotate(s.center, axis, -Math.PI / 2)
    return stickers.findIndex((o) => Math.hypot(...(o.center.map((v, i) => v - to[i]) as V)) < 0.01)
  }))
  const all = [solvedPoly('skewb')]
  for (let i = 0; i < all.length; i++) for (const p of perms) {
    const next = [...all[i]]
    p.forEach((to, from) => { next[to] = all[i][from] })
    if (!all.includes(next.join(''))) all.push(next.join(''))
  }
  return all
}

export function solvePoly(name: Name, state: string): string {
  const { stickers, moves } = puzzle(name)
  const home = solvedPoly(name)
  const count = (s: string) => [...s].sort().join('')
  if (count(state) !== count(home)) throw new Error('invalid')
  const main = Object.keys(moves).filter((m) => m[0] === m[0].toUpperCase())
  let from = state
  let goal = home
  let mask = (s: string) => s
  if (name === 'pyraminx') {
    // មិនគិតចុងជ្រុង (tip) ក្នុងការស្វែងរកដំណាក់កាលដំបូង
    const tips = new Set(['u', 'l', 'r', 'b'].flatMap((m) => moves[m].perm.flatMap((v, i) => (v !== i ? [i] : []))))
    mask = (s) => [...s].map((c, i) => (tips.has(i) ? '.' : c)).join('')
    from = mask(state)
    goal = mask(home)
  } else {
    const fixed = stickers.flatMap((s, i) => (s.points.some((p) => p.every((v) => v === 1)) ? [i] : []))
    const match = orientations().find((g) => fixed.every((i) => g[i] === state[i]))
    if (!match) throw new Error('invalid')
    goal = match
  }
  const back = search(goal, main, name, 6)
  let solution: string | undefined
  for (const [mid, path] of search(from, main, name, 5)) {
    const rest = back.get(mid)
    if (rest !== undefined) { solution = `${path} ${rest.split(' ').filter(Boolean).reverse().map(inverse).join(' ')}`.trim(); break }
  }
  if (solution === undefined) throw new Error('invalid')
  if (name === 'pyraminx') {
    for (const tip of ['u', 'l', 'r', 'b']) {
      const at = moves[tip].perm.flatMap((v, i) => (v !== i ? [i] : []))
      const fix = ['', tip, `${tip}'`].find((m) => { const s = applyPoly(name, state, `${solution} ${m}`); return at.every((i) => s[i] === home[i]) })
      if (fix === undefined) throw new Error('invalid')
      solution = `${solution} ${fix}`.trim()
    }
  }
  if (!isSolvedPoly(name, applyPoly(name, state, solution))) throw new Error('invalid')
  return solution
}
