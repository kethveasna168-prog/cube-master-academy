import { expect, test } from 'vitest'
import { solved } from '../engines/core/cube'
import { reduce, start, type Action } from '../features/simulator/session'

const run = (actions: Action[]) => actions.reduce(reduce, start(3))

test('undo and redo', () => {
  const played = run([{ type: 'play', alg: 'R U' }, { type: 'commit' }, { type: 'commit' }])
  const undone = [{ type: 'undo' }, { type: 'commit' }, { type: 'undo' }, { type: 'commit' }] as Action[]
  expect(undone.reduce(reduce, played).cube).toEqual(solved(3))
  const redone = [...undone, { type: 'redo' }, { type: 'commit' }, { type: 'redo' }, { type: 'commit' }] as Action[]
  expect(redone.reduce(reduce, played).cube).toEqual(played.cube)
})

test('bad algorithm is not queued', () => {
  expect(run([{ type: 'play', alg: 'R Q' }]).queue.length).toBe(0)
})
