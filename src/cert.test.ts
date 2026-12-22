import { expect, test } from 'vitest'
import { recordPass, validName } from './cert'
test('new pass is locked; paid certificate is kept', () => {
  const c = recordPass(null, 30, 95)
  expect(c.paid).toBe(false)
  const paid = { ...c, paid: true }
  expect(recordPass(paid, 50, 99)).toBe(paid)
  expect(validName('Asha Rao')).toBe(true)
  expect(validName(' ')).toBe(false)
})
