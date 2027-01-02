import { describe, expect, test } from 'vitest'
import { apply, isSolved, scramble, solved } from '../engines/core/cube'
import { invertAlg } from '../engines/core/notation'

const rep = (alg: string, k: number) => Array(k).fill(alg).join(' ')

describe.each([2, 3, 4, 5, 6, 7])('%ix cube', (n) => {
  test('every face turned 4 times is solved', () => {
    for (const f of ['U', 'R', 'F', 'D', 'L', 'B', 'x', 'y', 'z'])
      expect(apply(solved(n), rep(f, 4))).toEqual(solved(n))
  })
  test('scramble then inverse is solved', () => {
    for (let i = 0; i < 20; i++) {
      const s = scramble(n)
      const mixed = apply(solved(n), s)
      expect(apply(mixed, invertAlg(s))).toEqual(solved(n))
      for (const f of solved(1 + n - 1)) expect(mixed.filter((c) => c === f).length).toBe(n * n)
    }
  })
})

test('known 3x3 identities', () => {
  const s = solved(3)
  expect(isSolved(apply(s, rep("R U R' U'", 6)))).toBe(true)
  expect(isSolved(apply(s, rep('R U', 105)))).toBe(true)
  expect(isSolved(apply(s, rep('R U', 35)))).toBe(false)
  expect(apply(s, 'x')).toEqual(apply(s, "R M' L'"))
  expect(apply(s, 'y')).toEqual(apply(s, "U E' D'"))
  expect(apply(s, 'z')).toEqual(apply(s, "F S B'"))
  expect(apply(s, 'Rw')).toEqual(apply(s, "R M'"))
})

test('turn directions', () => {
  // R: F → U, U: F → L, F: U → R
  expect(apply(solved(3), 'R')[2]).toBe('F')
  expect(apply(solved(3), 'U')[36]).toBe('F')
  expect(apply(solved(3), 'F')[9]).toBe('U')
})

test('invalid moves are rejected', () => {
  for (const bad of ['Q', 'R3', 'M2x', '3Rw']) expect(() => apply(solved(3), bad)).toThrow()
  expect(() => apply(solved(2), 'M')).toThrow()
})
