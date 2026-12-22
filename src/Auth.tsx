import { FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SupabaseClient } from '@supabase/supabase-js'
import { validName } from './cert'

const input = 'mt-1 block w-full rounded-lg border border-slate-300 bg-white p-3'
const friendly = (m: string) => /invalid login/i.test(m) ? 'Email or password is incorrect.' : /already registered/i.test(m) ? 'This email already has an account. Please log in.' : m

export function Auth({ sb, mode }: { sb: SupabaseClient; mode: 'login' | 'register' | 'reset' }) {
  const [f, setF] = useState({ name: '', email: '', password: '' })
  const [show, setShow] = useState(false), [busy, setBusy] = useState(false), [msg, setMsg] = useState('')
  const go = useNavigate()
  const field = (k: keyof typeof f) => ({ required: true, className: input, value: f[k], onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value }) })
  async function submit(e: FormEvent) {
    e.preventDefault()
    if (mode === 'register' && !validName(f.name)) return setMsg('Enter your full name in English letters.')
    setBusy(true); setMsg('')
    const email = f.email.trim().toLowerCase(), password = f.password
    const r = mode === 'reset' ? await sb.auth.updateUser({ password })
      : mode === 'login' ? await sb.auth.signInWithPassword({ email, password })
      : await sb.auth.signUp({ email, password, options: { data: { full_name: f.name.trim() } } })
    setBusy(false)
    if (r.error) return setMsg(friendly(r.error.message))
    if (mode === 'reset') return setMsg('Password changed.')
    if ('session' in r.data && !r.data.session) return setMsg('Account could not be signed in. Email confirmation may still be on in Supabase.')
    go('/dashboard')
  }
  const forgot = async () => {
    if (!f.email) return setMsg('Enter your email first.')
    const r = await sb.auth.resetPasswordForEmail(f.email, { redirectTo: location.origin + '/reset' })
    setMsg(r.error?.message ?? 'If that account exists, a reset email has been sent.')
  }
  return <form onSubmit={submit} className="max-w-md space-y-4">
    <h1 className="text-3xl font-bold">{{ login: 'Welcome back', register: 'Create your account', reset: 'New password' }[mode]}</h1>
    {mode === 'register' && <label className="block">Full name (printed on your certificate)<input autoComplete="name" {...field('name')} /></label>}
    {mode !== 'reset' && <label className="block">Email<input type="email" autoComplete="email" {...field('email')} /></label>}
    <label className="block">Password (8 characters or more)<input minLength={8} type={show ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} {...field('password')} /></label>
    <label className="flex gap-2 text-sm"><input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} />Show password</label>
    <button disabled={busy} className="btn w-full bg-blue-700 text-white disabled:opacity-50">{busy ? 'Please wait…' : { login: 'Log in', register: 'Create account', reset: 'Save password' }[mode]}</button>
    <p role="status" className="text-red-700">{msg}</p>
    {mode === 'login' && <p className="flex justify-between text-sm underline"><button type="button" onClick={forgot}>Forgot password</button><Link to="/register">Create an account</Link></p>}
    {mode === 'register' && <p className="text-sm underline"><Link to="/login">I already have an account</Link></p>}
  </form>
}