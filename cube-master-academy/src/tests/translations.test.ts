import { expect, test } from 'vitest'
import km from '../translations/km/common.json'
import en from '../translations/en/common.json'

const keys = (o: object, p = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, `${p}${k}.`) : [p + k]))

test('Khmer and English have the same keys', () => {
  expect(keys(km).sort()).toEqual(keys(en).sort())
})
