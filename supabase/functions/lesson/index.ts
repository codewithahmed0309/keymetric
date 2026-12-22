import { db, json, must, score, serve } from '../_shared/http.ts'
import { lessons } from '../../../src/lessons.ts'
serve(async (uid, { lessonId, exercise, typed }) => {
  const target = lessons[lessonId - 1]?.exercises[exercise]
  if (!target || typeof typed !== 'string' || typed.length > target.length) return json({ error: 'Invalid' }, 400)
  const d = db()
  const rows = must(await d.from('lesson_progress').select('*').eq('student_id', uid)) ?? []
  if (rows.filter(r => r.completed && r.lesson_id < lessonId).length < lessonId - 1) return json({ error: 'Locked' }, 403)
  const s = score(typed, target, 60)
  if (s.accuracy < 90 || s.completion < 0.9) return json({ passed: false })
  const old = rows.find(r => r.lesson_id === lessonId)
  const exercises = [...new Set([...(old?.exercises ?? []), exercise])]
  must(await d.from('lesson_progress').upsert({ student_id: uid, lesson_id: lessonId, exercises, completed: exercises.length === 3, completed_at: exercises.length === 3 ? new Date().toISOString() : null }, { onConflict: 'student_id,lesson_id' }))
  return json({ passed: true })
})
