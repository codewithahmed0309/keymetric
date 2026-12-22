import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { createClient, Session } from '@supabase/supabase-js'
import { Home } from './Home'
import { Dashboard } from './Dashboard'
import { TypingBox } from './TypingBox'
import { download } from './Certificate'
import { lessons } from './lessons'
import { lessonPassed, isUnlocked, examEligible } from './engine'
import { Auth } from './Auth'
import { Policy, Footer } from './Policies'

const sb = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
const btn = 'rounded-lg bg-blue-700 px-4 py-2 text-white', input = 'mt-1 block w-full rounded border bg-white p-2'
async function call(fn: string, body: object) {
  const { data, error } = await sb.functions.invoke(fn, { body })
  if (!error) return data
  const detail = await error.context?.json?.().catch(() => null)
  throw new Error(detail?.error ?? 'Server request failed. Try again.')
}

function Find() {
  const [id, setId] = useState('')
  const go = useNavigate()
  return <form className="max-w-md space-y-4" onSubmit={e => { e.preventDefault(); go('/verify/' + encodeURIComponent(id.trim().toUpperCase())) }}>
    <h1 className="text-2xl font-bold">Verify a certificate</h1>
    <label className="block">Certificate ID<input required className={input} value={id} onChange={e => setId(e.target.value)} placeholder="KM-…" /></label>
    <button className={btn}>Verify</button>
  </form>
}

function useDone() {
  const [done, setDone] = useState<number[]>()
  const load = () => sb.auth.getUser().then(({ data }) => sb.from('lesson_progress').select('lesson_id').eq('student_id', data.user?.id).eq('completed', true))
    .then(r => { if (r.data) setDone(r.data.map(x => x.lesson_id)) })
  useEffect(() => { load() }, [])
  return [done, load] as const
}

function Lessons() {
  const [done] = useDone()
  if (!done) return <p>Loading your progress…</p>
  return <>
    <section className="hero"><h1 className="text-3xl font-bold">Your lessons</h1><p className="my-2">{done.length} of 20 completed</p><progress className="w-full" max={20} value={done.length} /></section>
    <ol className="grid gap-3 sm:grid-cols-2">{lessons.map(l => {
      const open = isUnlocked(l.id, done), ok = done.includes(l.id)
      const body = <><p className="text-sm text-blue-800">Lesson {l.id}, {l.level}</p><p className="font-bold">{l.title}</p><p className="text-sm">{ok ? '✅ Completed' : open ? '▶ Start' : '🔒 Locked'}</p></>
      return <li key={l.id}>{open ? <Link className="card block h-full p-4 hover:border-blue-600" to={`/lessons/${l.id}`}>{body}</Link> : <div className="card h-full p-4 opacity-60">{body}</div>}</li>
    })}</ol>
    <section className="hero"><h2 className="text-2xl font-bold">Final exam</h2>
      {examEligible(done) ? <Link className="underline" to="/final-exam">Take the exam now</Link> : <p>🔒 Opens after you complete all 20 lessons.</p>}</section>
  </>
}

function Lesson({ id }: { id: number }) {
  const [done] = useDone()
  const [ex, setEx] = useState(0), [state, setState] = useState<'typing' | 'saving' | 'saved' | 'error'>('typing'), [msg, setMsg] = useState(''), [typed, setTyped] = useState('')
  const go = useNavigate()
  const l = lessons[id - 1]
  const next = () => { if (ex < 2) { setEx(ex + 1); setState('typing'); setMsg('') } else go(id < 20 ? `/lessons/${id + 1}` : '/final-exam') }
  const save = (t: string) => {
    setTyped(t); setState('saving'); setMsg('Saving…')
    call('lesson', { lessonId: id, exercise: ex, typed: t }).then(
      d => { setState(d.passed ? 'saved' : 'error'); setMsg(d.passed ? 'Correct! Moving on. Press Enter to go now.' : 'Not saved. Press Enter to retry.') },
      e => { setState('error'); setMsg(e.message + ' Press Enter to retry.') })
  }
  useEffect(() => { if (state !== 'saved') return; const t = setTimeout(next, 1500); return () => clearTimeout(t) }, [state])
  if (!done) return <p>Loading…</p>
  if (!l || !isUnlocked(id, done)) return <Navigate to="/lessons" />
  return <>
    <section className="hero"><h1 className="text-3xl font-bold">{l.id}. {l.title}</h1><p>{l.goal} {l.guide}</p><div className="mt-3 flex gap-2">{[0, 1, 2].map(i => <button key={i} onClick={() => { setEx(i); setState('typing'); setMsg('') }} className={`rounded-full px-4 py-1 ${i === ex ? 'bg-white font-bold text-blue-900' : 'border border-white'}`}>Exercise {i + 1}</button>)}</div></section>
    <TypingBox key={ex} exact target={l.exercises[ex]} onDone={(_, __, t) => save(t)} onEnter={() => { if (state === 'saved') next(); else if (state === 'error') save(typed) }} />
    <p role="status" className="text-center text-lg font-semibold">{msg}</p>
    <Link className="underline" to="/lessons">All lessons</Link>
  </>
}
const Keyed = () => { const id = Number(useParams().lessonId); return <Lesson key={id} id={id} /> }

function Exam() {
  const [done] = useDone()
  const [a, setA] = useState<{ attemptId: string; text: string; seconds: number }>(), [res, setRes] = useState<any>(), [msg, setMsg] = useState(''), [typed, setTyped] = useState('')
  const start = () => { setRes(undefined); setMsg(''); setA(undefined); call('exam', { action: 'start' }).then(setA, e => setMsg(e.message)) }
  const send = (t: string) => { setTyped(t); setMsg('Submitting…'); call('exam', { action: 'submit', attemptId: a!.attemptId, typed: t }).then(r => { setRes(r); setMsg('') }, e => setMsg(e.message)) }
  if (!done) return <p>Loading…</p>
  if (!examEligible(done)) return <section className="hero"><h1 className="text-3xl font-bold">Final exam</h1><p>🔒 {done.length} of 20 lessons completed. Finish all 20 to unlock the 5-minute exam.</p><Link className="underline" to="/lessons">Go to lessons</Link></section>
  return <>
    <h1 className="text-3xl font-bold">Final examination</h1>
    <ul className="card list-disc space-y-1 p-5 pl-9"><li>5 minutes by default, one passage per attempt.</li><li>The clock starts as soon as you press Start.</li><li>You need the required speed and accuracy together. Retakes are free.</li></ul>
    {a && !res && <TypingBox key={a.attemptId} autoStart target={a.text} seconds={a.seconds} onDone={(_, __, t) => send(t)} />}
    {res && <p className="text-xl">{res.passed ? 'Passed' : 'Not passed'}: {res.wpm} WPM, {res.accuracy}% accuracy, {res.errors} errors, {res.duration} seconds. {res.passed && <Link className="underline" to="/certificate">Certificate</Link>}</p>}
    <p role="status">{msg}</p>
    {msg && msg !== 'Submitting…' && typed && !res && <button className="underline" onClick={() => send(typed)}>Retry submit</button>}
    {(!a || res || (msg && msg !== 'Submitting…')) && <button className={btn} onClick={start}>Start exam</button>}
  </>
}

function Certificate() {
  const [num, setNum] = useState<string>(), [msg, setMsg] = useState('')
  const show = (d: any) => { setNum(d.certificate ?? undefined); setMsg(d.certificate ? '' : 'No payment confirmed yet.') }
  const fail = (e: Error) => setMsg(e.message)
  useEffect(() => { call('pay', { action: 'status' }).then(show, fail) }, [])
  async function pay() {
    const o = await call('pay', { action: 'create' })
    if (o.certificate) return show(o)
    const w = window as any
    if (!w.Razorpay) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = ok; s.onerror = () => no(new Error('Checkout could not load.')); document.body.append(s) })
    const rz = new w.Razorpay({ key: o.keyId, order_id: o.orderId, amount: o.amount, currency: 'INR', name: 'KeyMetric',
      handler: (p: any) => { setMsg('Verifying…'); call('pay', { action: 'verify', orderId: p.razorpay_order_id, paymentId: p.razorpay_payment_id, signature: p.razorpay_signature }).then(show, fail) },
      modal: { ondismiss: () => setMsg('Payment window closed. If money was taken, use Check payment.') } })
    rz.on('payment.failed', () => setMsg('Payment failed. You can try again.')); rz.open()
  }
  return <>
    <h1 className="text-3xl font-bold">Your certificate</h1>
    {num ? <p>Unlocked. <Link className="underline" to={`/verify/${num}`}>View and download</Link></p> : <>
      <div className="relative border-4 border-double border-blue-900 bg-white p-8 text-center"><p aria-hidden className="blur-md select-none">KeyMetric Certificate of Achievement</p><p className="font-bold">🔒 Locked</p></div>
      <p>Pass the exam, then unlock your certificate for ₹19.</p>
      <button className={btn} onClick={() => pay().catch(fail)}>PAY ₹19 & UNLOCK CERTIFICATE</button>{' '}
      <button className="underline" onClick={() => call('pay', { action: 'status' }).then(show, fail)}>Check payment</button></>}
    <p role="status">{msg}</p>
  </>
}

function Verify() {
  const { certificateId } = useParams()
  const [c, setC] = useState<any>()
  const [owner, setOwner] = useState(false)
  useEffect(() => {
    sb.auth.getUser().then(async ({ data }) => {
      if (!data.user) return setOwner(false)
      const own = await sb.from('certificates').select('id').eq('certificate_number', certificateId).eq('student_id', data.user.id).maybeSingle()
      setOwner(!!own.data)
    })
  }, [certificateId])
  useEffect(() => { sb.rpc('verify_certificate', { p_number: certificateId }).then(r => setC(r.error ? 'error' : r.data?.[0] ?? null)) }, [certificateId])
  if (c === undefined) return <p>Checking…</p>
  if (c === 'error') return <p>Verification is unavailable. Try again.</p>
  if (!c) return <h1 className="text-2xl font-bold">Invalid certificate</h1>
  const valid = c.status === 'valid', date = String(c.exam_date).slice(0, 10)
  return <><h1 className="text-2xl font-bold">{valid ? 'Valid certificate' : 'Revoked certificate'}</h1>
    <p>{c.student_name}, {c.certificate_number}, {c.wpm} WPM, {c.accuracy}% accuracy, {date}. Issued by KeyMetric.</p>
    {valid && owner && <button className={btn} onClick={() => download({ id: c.certificate_number, name: c.student_name, wpm: c.wpm, accuracy: c.accuracy, date, paid: true }, false)}>Download PDF</button>}
    <section className="hero space-y-3"><h2 className="text-xl font-bold">Want your own typing certificate?</h2><p>20 free lessons and a free exam. Unlock your certificate for ₹19 after you pass.</p><Link className="btn inline-block bg-white text-blue-900" to="/">Start learning</Link></section></>
}

export function LiveApp() {
  const [s, setS] = useState<Session | null>()
  useEffect(() => { sb.auth.getSession().then(r => setS(r.data.session)); const { data } = sb.auth.onAuthStateChange((_, x) => setS(x)); return () => data.subscription.unsubscribe() }, [])
  if (s === undefined) return <p className="p-8">Loading…</p>
  const guard = (p: JSX.Element) => s ? p : <Navigate to="/login" replace />
  return <BrowserRouter>
    <header className="sticky top-0 z-10 flex flex-wrap justify-between gap-2 bg-slate-900 px-6 py-4 text-white"><Link to="/" className="text-xl font-extrabold"><span className="mr-2 rounded-md border-b-4 border-blue-300 bg-blue-600 px-2">K</span>KeyMetric</Link>
      <nav className="flex flex-wrap items-center gap-5">{s && <Link to="/dashboard">Dashboard</Link>}<Link to="/lessons">Lessons</Link><Link to="/final-exam">Exam</Link><Link to="/certificate">Certificate</Link>{s ? <button onClick={() => sb.auth.signOut()}>Log out</button> : <Link to="/login">Log in</Link>}</nav></header>
    <main className="mx-auto max-w-5xl space-y-5 p-4"><Routes>
      <Route path="/" element={<Home />} />
      <Route path="/verify" element={<Find />} />
      {(['privacy', 'terms', 'refunds', 'contact'] as const).map(n => <Route key={n} path={'/' + n} element={<Policy key={n} name={n} />} />)}
      <Route path="*" element={<Navigate to="/" />} />
      <Route path="/login" element={s ? <Navigate to="/dashboard" /> : <Auth key="l" sb={sb} mode="login" />} />
      <Route path="/register" element={s ? <Navigate to="/dashboard" /> : <Auth key="r" sb={sb} mode="register" />} />
      <Route path="/reset" element={guard(<Auth key="p" sb={sb} mode="reset" />)} />
      <Route path="/dashboard" element={guard(<Dashboard sb={sb} />)} />
      <Route path="/lessons" element={guard(<Lessons />)} />
      <Route path="/lessons/:lessonId" element={guard(<Keyed />)} />
      <Route path="/final-exam" element={guard(<Exam />)} />
      <Route path="/certificate" element={guard(<Certificate />)} />
      <Route path="/verify/:certificateId" element={<Verify />} />
    </Routes></main>
    <Footer />
  </BrowserRouter>
}