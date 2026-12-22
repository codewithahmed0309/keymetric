import { useState } from 'react'
import { rules } from './engine'
import { Activity, User, read, write } from './account'
import { loadCert } from './cert'

export function Admin({ done }: { done: number[] }) {
  const [form, setForm] = useState({ ...rules })
  const [msg, setMsg] = useState('')
  const a = read<Activity>('tc-activity', { sessions: 0, best: 0, latest: 0 }), u = read<User | null>('tc-profile', null), c = loadCert()
  const fields = [['examSeconds', 'Exam duration (seconds)', 30, 1800], ['minWpm', 'Passing WPM', 1, 150], ['minAccuracy', 'Passing accuracy (%)', 50, 100]] as const
  const save = () => {
    if (fields.some(([k, , min, max]) => !(form[k] >= min && form[k] <= max))) return setMsg('A value is out of range.')
    Object.assign(rules, form); write('tc-rules', form); setMsg('Exam rules saved for this preview.')
  }
  return <>
    <h1 className="text-3xl font-bold">Admin preview</h1>
    <p className="text-sm">Shows this browser only. It has no admin security and is left out of production.</p>
    <p>Student: {u ? `${u.name} (${u.email})` : 'none'}. Lessons completed: {done.length}. Practice sessions: {a.sessions}. Certificate: {c ? (c.paid ? 'issued (demo)' : 'passed, unpaid') : 'none'}.</p>
    {fields.map(([k, label]) => <label key={k} className="block">{label}<input type="number" className="mt-1 block rounded border bg-white p-2" value={form[k]} onChange={e => setForm({ ...form, [k]: Number(e.target.value) })} /></label>)}
    <button className="rounded-lg bg-blue-700 px-4 py-2 text-white" onClick={save}>Save rules</button>
    <p role="status">{msg}</p>
  </>
}
