import { expect, test } from 'vitest'
import { apply, isSolved, scramble, solved } from '../engines/core/cube'
import { solve } from '../engines/solver'

test('3x3 random scrambles are solved', () => {
  for (let i = 0; i < 20; i++) {
    const cube = apply(solved(3), scramble(3, 25))
    expect(isSolved(apply(cube, solve(cube)))).toBe(true)
  }
}, 120000)

test('2x2 random scrambles are solved', () => {
  for (let i = 0; i < 20; i++) {
    const cube = apply(solved(2), scramble(2))
    expect(isSolved(apply(cube, solve(cube)))).toBe(true)
  }
}, 120000)

test('impossible cubes are rejected', () => {
  const twisted = [...solved(3)]
  ;[twisted[8], twisted[9], twisted[20]] = [twisted[9], twisted[20], twisted[8]]
  expect(() => solve(twisted)).toThrow()
  const painted = [...solved(2)]
  painted[0] = 'R'
  expect(() => solve(painted)).toThrow()
}, 120000)

test.each([4, 5, 6, 7])('%ix random scrambles are solved', (n) => {
  for (let i = 0; i < 5; i++) {
    const cube = apply(solved(n), scramble(n, 60))
    expect(isSolved(apply(cube, solve(cube)))).toBe(true)
  }
}, 120000)
