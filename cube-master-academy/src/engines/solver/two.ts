// Solver 2x2 ខ្លីបំផុត (ស្វែងរកពីសងខាង)
import { apply, solved, type State } from '../core/cube'
import { invertAlg, tokens } from '../core/notation'

const MOVES = ['U', "U'", 'U2', 'R', "R'", 'R2', 'F', "F'", 'F2']
const ROTATIONS = ['', 'x', 'x2', "x'", 'z', "z'"].flatMap((a) => ['', 'y', 'y2', "y'"].map((b) => `${a} ${b}`.trim()))
const ids = Array.from({ length: 24 }, (_, i) => i)
const perms = MOVES.map((m) => apply(ids as never, m) as unknown as number[])
const key = (s: string, p: number[]) => p.map((i) => s[i]).join('')

function search(from: string, depth: number) {
  const seen = new Map([[from, '']])
  let frontier = [from]
  for (let d = 0; d < depth; d++) {
    const next: string[] = []
    for (const s of frontier) perms.forEach((p, m) => {
      const n = key(s, p)
      if (!seen.has(n)) { seen.set(n, `${seen.get(s)} ${MOVES[m]}`); next.push(n) }
    })
    frontier = next
  }
  return seen
}

let back: Map<string, string> | undefined

export function solve2(state: State): string {
  const home = solved(2)
  // បង្វិល Cube ទាំងមូល ឲ្យជ្រុង DBL (sticker 14, 18, 23) នៅកន្លែងរបស់វា
  const rotation = ROTATIONS.find((r) => { const s = apply(state, r); return [14, 18, 23].every((i) => s[i] === home[i]) })
  if (rotation === undefined) throw new Error('invalid')
  const from = apply(state, rotation).join('')
  back ??= search(home.join(''), 6)
  for (const [mid, path] of search(from, 5)) {
    const rest = back.get(mid)
    if (rest !== undefined) return tokens(`${rotation} ${path} ${invertAlg(rest)}`).join(' ')
  }
  throw new Error('invalid')
}
