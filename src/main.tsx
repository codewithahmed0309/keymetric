import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link, Navigate, useParams } from 'react-router-dom'
import { lessons, examPassages } from './lessons'
import { examEligible, examPassed, isUnlocked, lessonPassed, rules, Stats } from './engine'
import { TypingBox } from './TypingBox'
import { loadCert, recordPass, saveCert } from './cert'
import { Certificate, Verify } from './Certificate'
import { User, read, write, record } from './account'
import { Auth, Dashboard, Home } from './pages'
import { Admin } from './Admin'
import { LiveApp } from './Live'
import './index.css'

const btn = 'inline-block rounded-lg bg-blue-700 px-4 py-2 font-medium text-white'
const load = (): number[] => { try { return JSON.parse(localStorage.getItem('tc-preview') ?? '[]') } catch { return [] } }

function Lessons({ done }: { done: number[] }) {
  return <>
    <h1 className="text-3xl font-bold">Your lessons</h1>
    <p>{done.length} of 20 completed</p><progress className="w-full" max={20} value={done.length} />
    <ol className="divide-y rounded-lg border bg-white">{lessons.map(l => {
      const open = isUnlocked(l.id, done)
      return <li key={l.id} className="flex justify-between gap-3 p-4">
        <div><b>{l.id}. {l.title}</b><p className="text-sm text-slate-600">{l.goal} {l.level}, about {l.minutes} minutes.</p></div>
        {open ? <Link className="self-center text-blue-700 underline" to={`/lessons/${l.id}`}>{done.includes(l.id) ? 'Completed, retry' : 'Start'}</Link> : <span className="self-center text-slate-500">Locked</span>}
      </li>
    })}</ol>
    {examEligible(done) ? <Link className={btn} to="/final-exam">Take the final exam</Link> : <p>The final exam unlocks after all 20 lessons.</p>}
  </>
}

function Lesson({ done, complete }: { done: number[]; complete: (n: number) => void }) {
  const id = Number(useParams().lessonId)
  const [ex, setEx] = useState(0)
  const [tryNo, setTry] = useState(0)
  const [result, setResult] = useState<Stats>()
  const l = lessons[id - 1]
  if (!l || !isUnlocked(id, done)) return <Navigate to="/lessons" />
  const reset = (n: number) => { setEx(n); setTry(tryNo + 1); setResult(undefined) }
  const ok = result && lessonPassed(result)
  return <>
    <h1 className="text-3xl font-bold">{l.title}</h1>
    <p>{l.goal} {l.guide}</p>
    <p>Exercise {ex + 1} of 3. Finish with at least 90% accuracy. The timer starts on your first key.</p>
    <TypingBox key={tryNo} target={l.exercises[ex]} onDone={r => { setResult(r); record(r.wpm, r.accuracy); if (ex === 2 && lessonPassed(r)) complete(id) }} />
    <p role="status">{result && (ok ? 'Exercise passed.' : 'Below 90%. Try again slowly.')}</p>
    <div className="flex gap-3">
      <button className="underline" onClick={() => reset(ex)}>Restart exercise</button>
      {ok && ex < 2 && <button className={btn} onClick={() => reset(ex + 1)}>Next exercise</button>}
      {ok && ex === 2 && <Link className={btn} to={id < 20 ? `/lessons/${id + 1}` : '/final-exam'}>{id < 20 ? 'Next lesson' : 'Go to final exam'}</Link>}
    </div>
  </>
}

function Exam({ done }: { done: number[] }) {
  const [attempt, setAttempt] = useState(0)
  const [res, setRes] = useState<{ r: Stats; ms: number }>()
  if (!examEligible(done)) return <p>Complete all 20 lessons to unlock the exam.</p>
  return <>
    <h1 className="text-3xl font-bold">Final examination</h1>
    <p>{rules.examSeconds / 60} minutes. Pass with {rules.minWpm} net WPM and {rules.minAccuracy}% accuracy. Retakes are free.</p>
    {res ? <section className="rounded-lg border bg-white p-4">
      <h2 className="text-2xl font-bold">{examPassed(res.r) ? 'Passed' : 'Not passed'}</h2>
      <p>{read<User | null>('tc-user', null)?.name}. {res.r.wpm} WPM, {res.r.accuracy}% accuracy, {res.r.errors} errors, {Math.round(res.ms / 1000)} seconds, {new Date().toLocaleDateString()}.</p>
      {examPassed(res.r) && <p><Link className="underline" to="/certificate">View your certificate</Link></p>}
      <button className={btn} onClick={() => { setAttempt(attempt + 1); setRes(undefined) }}>Retake exam</button>
    </section> : <TypingBox key={attempt} seconds={rules.examSeconds} target={examPassages[attempt % examPassages.length]} onDone={(r, ms) => { setRes({ r, ms }); record(r.wpm, r.accuracy); if (examPassed(r)) { const c = recordPass(loadCert(), r.wpm, r.accuracy); saveCert({ ...c, name: c.name || read<User | null>('tc-user', null)?.name || '' }) } }} />}
  </>
}

Object.assign(rules, import.meta.env.DEV ? read('tc-rules', {}) : {})

function App() {
  const [done, setDone] = useState(load)
  const complete = (n: number) => {
    const next = [...new Set([...done, n])]
    setDone(next)
    try { localStorage.setItem('tc-preview', JSON.stringify(next)) } catch { /* storage unavailable */ }
  }
  const [user, setUser] = useState(() => read<User | null>('tc-user', null))
  const signIn = (u: User | null) => { setUser(u); write('tc-user', u); if (u) write('tc-profile', u) }
  const guard = (page: JSX.Element) => user ? page : <Navigate to="/login" replace />
  return <BrowserRouter>
    <header className="bg-slate-900 p-4 text-white"><nav className="mx-auto flex max-w-3xl justify-between"><Link to="/" className="text-xl font-bold">KeyMetric</Link><span className="flex gap-4"><Link to="/dashboard">Dashboard</Link><Link to="/lessons">Lessons</Link>{user ? <button onClick={() => signIn(null)}>Log out</button> : <Link to="/login">Log in</Link>}</span></nav></header>
    <p className="bg-amber-200 p-2 text-center text-sm">Preview mode: progress stays in this browser only.</p>
    <main className="mx-auto max-w-3xl space-y-5 p-4">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Auth key="r" register signIn={signIn} />} />
        <Route path="/login" element={<Auth key="l" signIn={signIn} />} />
        <Route path="/dashboard" element={guard(<Dashboard user={user!} done={done} />)} />
        <Route path="/lessons" element={guard(<Lessons done={done} />)} />
        <Route path="/lessons/:lessonId" element={guard(<Keyed done={done} complete={complete} />)} />
        <Route path="/final-exam" element={guard(<Exam done={done} />)} />
        <Route path="/certificate" element={guard(<Certificate eligible={examEligible(done)} />)} />
        <Route path="/verify/:certificateId" element={<Verify />} />
        <Route path="/admin" element={guard(<Admin done={done} />)} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </main>
  </BrowserRouter>
}
function Keyed(p: { done: number[]; complete: (n: number) => void }) {
  return <Lesson key={useParams().lessonId} {...p} />
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>{import.meta.env.VITE_SUPABASE_URL ? <LiveApp /> : import.meta.env.DEV ? <App /> : <p className="p-8">KeyMetric is not open yet.</p>}</StrictMode>)
