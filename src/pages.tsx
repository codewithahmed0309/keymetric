import { FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Activity, User, read, validEmail } from './account'
import { validName, loadCert } from './cert'
import { lessons } from './lessons'
import { examEligible, isUnlocked } from './engine'

const btn = 'inline-block rounded-lg bg-blue-700 px-4 py-2 font-medium text-white'
const input = 'mt-1 block w-full rounded border bg-white p-2'

export function Auth({ register, signIn }: { register?: boolean; signIn: (u: User) => void }) {
  const [msg, setMsg] = useState('')
  const go = useNavigate()
  const enter = (u: User) => { signIn(u); go('/dashboard') }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email')).trim().toLowerCase(), name = String(f.get('name') ?? '').trim()
    if (!validEmail(email)) return setMsg('Enter a valid email address.')
    if (String(f.get('password')).length < 8) return setMsg('Use at least 8 characters for the password.')
    if (register) return validName(name) ? enter({ name, email }) : setMsg('Enter your full name in English letters.')
    const saved = read<User | null>('tc-profile', null)
    return saved?.email === email ? enter(saved) : setMsg('No preview account with this email. Register first.')
  }
  return <form onSubmit={submit} noValidate className="max-w-sm space-y-3">
    <h1 className="text-3xl font-bold">{register ? 'Register' : 'Log in'}</h1>
    <p className="text-sm">Preview only. Passwords are not checked against an account or saved, so do not use a real one.</p>
    {register && <label className="block">Full name<input name="name" className={input} autoComplete="name" /></label>}
    <label className="block">Email<input name="email" type="email" className={input} autoComplete="email" /></label>
    <label className="block">Password<input name="password" type="password" className={input} /></label>
    <p role="alert" className="text-red-700">{msg}</p>
    <button className={btn}>{register ? 'Create account' : 'Log in'}</button>
    <div className="flex flex-wrap gap-4 text-sm underline">
      <button type="button" onClick={() => enter({ name: 'Preview Student', email: 'preview@example.com' })}>Preview login</button>
      {!register && <button type="button" onClick={() => setMsg('Password reset will work once Supabase is connected.')}>Forgot password</button>}
      <Link to={register ? '/login' : '/register'}>{register ? 'I have an account' : 'Register'}</Link>
    </div>
  </form>
}

export function Dashboard({ user, done }: { user: User; done: number[] }) {
  const a = read<Activity>('tc-activity', { sessions: 0, best: 0, latest: 0 })
  const c = loadCert()
  const next = lessons.find(l => !done.includes(l.id) && isUnlocked(l.id, done))
  const rows = {
    'Lessons completed': `${done.length} of 20`, 'Current lesson': next?.title ?? 'All complete',
    'Practice sessions': a.sessions, 'Best speed': `${a.best} WPM`, 'Latest accuracy': `${a.latest}%`,
    'Final exam': examEligible(done) ? 'Eligible' : 'Locked', Certificate: c?.paid ? 'Unlocked (demo)' : c ? 'Ready, locked' : 'Not earned yet',
  }
  return <>
    <h1 className="text-3xl font-bold">Welcome, {user.name}</h1>
    <progress className="w-full" max={20} value={done.length} />
    <dl className="grid gap-4 sm:grid-cols-2">{Object.entries(rows).map(([k, v]) => <div key={k} className="border-l-4 border-blue-700 bg-white p-3"><dt className="text-slate-500">{k}</dt><dd className="text-xl font-semibold">{v}</dd></div>)}</dl>
    <Link className={btn} to={next ? `/lessons/${next.id}` : '/final-exam'}>Continue learning</Link>
  </>
}

export function Home() {
  const faq = [['What is free?', 'Registration, all lessons, practice, the exam, retakes and results.'], ['What costs ₹19?', 'Only unlocking the certificate, after you pass.'], ['What do I need to pass?', '20 WPM with 90% accuracy in a 5-minute exam.'], ['Can I buy a certificate today?', 'No. This preview uses a demo payment.']]
  return <>
    <h1 className="text-4xl font-bold">Learn. Practice. Type. Achieve.</h1>
    <p className="text-lg">Learn touch typing and work towards a KeyMetric certificate.</p>
    <Link className={btn} to="/register">Start learning</Link>
    <h2 className="text-2xl font-bold">How it works</h2>
    <ol className="list-decimal pl-6"><li>Complete 20 lessons, from the home row to timed practice.</li><li>Pass the free final exam.</li><li>Unlock your certificate for ₹19.</li></ol>
    <p>Touch typing helps you write faster, make fewer errors and keep your eyes on your work.</p>
    <div className="border-4 border-double border-blue-900 bg-white p-6 text-center"><p className="font-bold">Certificate of Achievement</p><p className="font-serif text-2xl">Your Name</p><p className="text-sm">Sample layout</p></div>
    <h2 className="text-2xl font-bold">Questions</h2>
    {faq.filter(([q]) => !import.meta.env.VITE_SUPABASE_URL || !q.startsWith('Can I')).map(([q, ans]) => <details key={q}><summary className="font-medium">{q}</summary><p>{ans}</p></details>)}
    <footer className="border-t pt-4 text-sm">KeyMetric</footer>
  </>
}
