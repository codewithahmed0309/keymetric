import { expect, test } from 'vitest'
import { empty, step, stats, examPassed, isUnlocked, examEligible } from './engine'
import { lessons } from './lessons'
const type = (keys: string[], target: string) => keys.reduce((s, v) => step(s, v, target), empty)

test('speed and accuracy, with mistakes kept after backspace', () => {
  const r = stats(type(['a', 'ax', 'a', 'ab'], 'ab'), 'ab', 6000)
  expect(r).toMatchObject({ wpm: 4, errors: 1, accuracy: 66.6 })
})
test('blocks paste, extra characters and tiny sessions', () => {
  expect(step(empty, 'abc', 'abc')).toBe(empty)
  expect(type(['a', 'ab'], 'a').value).toBe('a')
  expect(stats(type(['a'], 'a'), 'a', 100).wpm).toBe(0)
  expect(stats(empty, 'a', 9000).accuracy).toBe(0)
})
test('pass needs both speed and accuracy', () => {
  const base = { wpm: 20, gross: 20, accuracy: 90, errors: 0, completion: 1 }
  expect(examPassed(base)).toBe(true)
  expect(examPassed({ ...base, wpm: 80, accuracy: 89.9 })).toBe(false)
  expect(examPassed({ ...base, wpm: 19 })).toBe(false)
})
test('sequential lessons', () => {
  expect(lessons).toHaveLength(20)
  expect(isUnlocked(3, [1])).toBe(false)
  expect(examEligible(lessons.map(l => l.id))).toBe(true)
  expect(examEligible([20])).toBe(false)
})
