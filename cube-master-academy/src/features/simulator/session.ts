import { apply, solved, type State } from '../../engines/core/cube'
import { invertAlg, parseMove, tokens } from '../../engines/core/notation'

type Step = { move: string; kind: 'play' | 'undo' | 'redo' }
export type Session = { n: number; cube: State; queue: Step[]; done: string[]; undone: string[]; paused: boolean; step: boolean; count: number; error: string }
export type Action =
  | { type: 'load'; cube: State } | { type: 'reset'; n?: number } | { type: 'scramble'; alg: string } | { type: 'play'; alg: string }
  | { type: 'undo' } | { type: 'redo' } | { type: 'commit' } | { type: 'pause' } | { type: 'step' } | { type: 'stop' }

export const start = (n: number): Session =>
  ({ n, cube: solved(n), queue: [], done: [], undone: [], paused: false, step: false, count: 0, error: '' })

export function reduce(s: Session, a: Action): Session {
  switch (a.type) {
    case 'load': return { ...start(Math.sqrt(a.cube.length / 6)), cube: a.cube, count: s.count + 1 }
    case 'reset': return start(a.n ?? s.n)
    case 'scramble': return { ...start(s.n), cube: apply(solved(s.n), a.alg) }
    case 'play': {
      const moves = tokens(a.alg.replace(/’/g, "'"))
      try { moves.forEach((m) => parseMove(m, s.n)) } catch (e) { return { ...s, error: (e as Error).message } }
      return { ...s, error: '', queue: [...s.queue, ...moves.map((move): Step => ({ move, kind: 'play' }))] }
    }
    case 'undo': {
      const last = s.done.at(-1)
      return last && !s.queue.length ? { ...s, queue: [{ move: invertAlg(last), kind: 'undo' }], step: true } : s
    }
    case 'redo': {
      const next = s.undone.at(-1)
      return next && !s.queue.length ? { ...s, queue: [{ move: next, kind: 'redo' }], step: true } : s
    }
    case 'commit': {
      const [head, ...queue] = s.queue
      if (!head) return s
      const done = head.kind === 'undo' ? s.done.slice(0, -1) : [...s.done, head.move]
      const undone = head.kind === 'undo' ? [...s.undone, s.done.at(-1)!]
        : head.kind === 'redo' ? s.undone.slice(0, -1) : []
      return { ...s, cube: apply(s.cube, head.move), queue, done, undone, step: false, count: s.count + 1 }
    }
    case 'pause': return { ...s, paused: !s.paused }
    case 'step': return { ...s, step: true }
    case 'stop': return { ...s, queue: [], step: false, paused: false }
  }
}
