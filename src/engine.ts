export interface Typing { value: string; typed: number; correct: number }
export const empty: Typing = { value: '', typed: 0, correct: 0 }

/** Accepts one added character (blocks paste) or any deletion. Mistakes stay counted after Backspace. */
export function step(s: Typing, next: string, target: string): Typing {
  const added = next.length - s.value.length
  if (next.length > target.length || added > 1) return s
  if (added < 1) return { ...s, value: next }
  let i = 0
  while (i < s.value.length && s.value[i] === next[i]) i++
  return { value: next, typed: s.typed + 1, correct: s.correct + (next[i] === target[i] ? 1 : 0) }
}

export function stats(s: Typing, target: string, ms: number) {
  const matched = [...s.value].filter((c, i) => c === target[i]).length
  const minutes = ms / 60000
  const valid = ms >= 5000 // very short sessions get no speed
  return {
    wpm: valid ? Math.floor(matched / 5 / minutes) : 0,
    gross: valid ? Math.floor(s.value.length / 5 / minutes) : 0,
    accuracy: s.typed ? Math.floor((s.correct / s.typed) * 1000) / 10 : 0,
    errors: s.typed - s.correct,
    completion: target.length ? matched / target.length : 0,
  }
}
export type Stats = ReturnType<typeof stats>

export const rules = { examSeconds: 300, minWpm: 20, minAccuracy: 90 }
export const lessonPassed = (r: Stats) => r.accuracy >= 90 && r.completion >= 0.9
export const examPassed = (r: Stats) => r.wpm >= rules.minWpm && r.accuracy >= rules.minAccuracy
export const isUnlocked = (n: number, done: number[]) =>
  Array.from({ length: n - 1 }, (_, i) => i + 1).every(x => done.includes(x))
export const examEligible = (done: number[]) => isUnlocked(21, done)
