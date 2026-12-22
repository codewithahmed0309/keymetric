import { expect, test } from 'vitest'
import { addSession, validEmail } from './account'
test('activity and email rules', () => {
  expect(addSession({ sessions: 1, best: 30, latest: 90 }, 20, 95)).toEqual({ sessions: 2, best: 30, latest: 95 })
  expect(validEmail('a@b.in')).toBe(true)
  expect(validEmail('a@b')).toBe(false)
})
