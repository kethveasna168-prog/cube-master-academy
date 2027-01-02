import { expect, test } from 'vitest'
import { applyPoly, isSolvedPoly, scramblePoly, solvedPoly } from '../engines/poly/poly'
import { solvePoly } from '../engines/poly/solve'

test.each(['pyraminx', 'skewb'] as const)('%s scrambles are solved', (name) => {
  for (let i = 0; i < 5; i++) {
    const state = applyPoly(name, solvedPoly(name), scramblePoly(name))
    expect(isSolvedPoly(name, applyPoly(name, state, solvePoly(name, state)))).toBe(true)
  }
}, 120000)
