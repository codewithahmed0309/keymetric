import { db, json, must, score, serve } from '../_shared/http.ts'
import { examPassages } from '../../../src/lessons.ts'
serve(async (uid, { action, attemptId, typed }) => {
  const d = db()
  const cfg = must(await d.from('settings').select('*').single())!
  if (action === 'start') {
    const done = must(await d.from('lesson_progress').select('lesson_id').eq('student_id', uid).eq('completed', true))!
    if (done.length < 20) return json({ error: 'Complete all 20 lessons' }, 403)
    const passage = Math.floor(Math.random() * examPassages.length)
    const a = must(await d.from('exam_attempts').insert({ student_id: uid, passage }).select().single())!
    return json({ attemptId: a.id, text: examPassages[passage], seconds: cfg.exam_seconds })
  }
  const a = must(await d.from('exam_attempts').select('*').eq('id', attemptId).eq('student_id', uid).is('completed_at', null).single())!
  const target = examPassages[a.passage]
  const elapsed = (Date.now() - Date.parse(a.started_at)) / 1000
  if (typeof typed !== 'string' || typed.length > target.length || elapsed > cfg.exam_seconds + 15) return json({ error: 'Invalid or late' }, 400)
  const duration = Math.max(5, Math.min(elapsed, cfg.exam_seconds))
  const s = score(typed, target, duration)
  const result = { wpm: s.wpm, accuracy: s.accuracy, errors: s.errors, duration: Math.round(duration), passed: s.wpm >= cfg.min_wpm && s.accuracy >= cfg.min_accuracy }
  must(await d.from('exam_attempts').update({ ...result, completed_at: new Date().toISOString() }).eq('id', a.id).is('completed_at', null).select().single())
  return json(result)
})
