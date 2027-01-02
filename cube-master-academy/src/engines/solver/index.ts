import { apply, isSolved, sizeOf, type State } from '../core/cube'
import { solve3 } from './three'
import { solve2 } from './two'

/** ផ្ទៀងផ្ទាត់ចម្លើយជានិច្ច មុនបង្ហាញ */
export function solve(state: State): string {
  const solution = sizeOf(state) === 2 ? solve2(state) : solve3(state)
  if (!isSolved(apply(state, solution))) throw new Error('verify-failed')
  return solution
}
