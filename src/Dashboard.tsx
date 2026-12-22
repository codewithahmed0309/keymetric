import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { SupabaseClient } from '@supabase/supabase-js'
import { lessons } from './lessons'
import { examEligible, isUnlocked } from './engine'

export function Dashboard({ sb }: { sb: SupabaseClient }) {
  const [d, setD] = useState<{ name: string; done: number[]; exams: any[]; cert?: string }>()
  const [error, setError] = useState('')
  useEffect(() => {
    (async () => {
      const user = (await sb.auth.getUser()).data.user!
      const [p, e, c] = await Promise.all([
        sb.from('lesson_progress').select('lesson_id').eq('student_id', user.id).eq('completed', true),
        sb.from('exam_attempts').select('wpm,accuracy').eq('student_id', user.id).not('completed_at', 'is', null).order('completed_at', { ascending: false }),
        sb.from('certificates').select('certificate_number').eq('student_id', user.id).maybeSingle()])
      const failed = p.error ?? e.error ?? c.error
      if (failed) return setError(failed.message)
      setD({ name: user.user_metadata.full_name || 'student', done: p.data!.map(x => x.lesson_id), exams: e.data!, cert: c.data?.certificate_number })
    })()
  }, [])
  if (error) return <p role="alert">Could not load the dashboard: {error}</p>
  if (!d) return <p>Loading your dashboard…</p>
  const next = lessons.find(l => !d.done.includes(l.id) && isUnlocked(l.id, d.done))
  const stats = [['Lessons completed', `${d.done.length} / 20`], ['Exam attempts', d.exams.length], ['Best exam speed', d.exams.length ? Math.max(...d.exams.map(x => x.wpm)) + ' WPM' : 'No exam yet'], ['Latest exam accuracy', d.exams.length ? d.exams[0].accuracy + '%' : 'No exam yet'], ['Final exam', examEligible(d.done) ? 'Open' : 'Locked'], ['Certificate', d.cert ? 'Unlocked' : 'Locked']]
  return <div className="space-y-5">
    <section className="hero space-y-3"><h1 className="text-3xl font-bold">Welcome, {d.name}</h1>
      <p>{next ? `Next: lesson ${next.id}, ${next.title}` : 'All lessons completed.'}</p>
      <progress className="w-full" max={20} value={d.done.length} />
      <Link className="btn inline-block bg-white text-blue-900" to={next ? `/lessons/${next.id}` : '/final-exam'}>Continue learning</Link></section>
    <dl className="grid gap-4 sm:grid-cols-3">{stats.map(([k, v]) => <div key={k} className="card p-4"><dt className="text-sm text-slate-500">{k}</dt><dd className="text-2xl font-bold text-blue-800">{v}</dd></div>)}</dl>
    {d.cert && <Link className="underline" to={`/verify/${d.cert}`}>View your certificate</Link>}
  </div>
}