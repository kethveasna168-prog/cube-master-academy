import { apply, isSolved, sizeOf, type State } from '../core/cube'
import { solve3 } from './three'
import { solveBig } from './big'
import { solve2 } from './two'

/** ផ្ទៀងផ្ទាត់ចម្លើយជានិច្ច មុនបង្ហាញ */
export function solve(state: State): string {
  const n = sizeOf(state)
  if (n > 5) throw new Error('unsupported')
  const solution = n === 2 ? solve2(state) : n === 3 ? solve3(state) : solveBig(state, n)
  if (!isSolved(apply(state, solution))) throw new Error('verify-failed')
  return solution
}
