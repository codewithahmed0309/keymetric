import { useEffect, useRef, useState } from 'react'
import { Keyboard } from './Keyboard'
import { empty, step, stats, Stats } from './engine'

export function TypingBox({ target, seconds, onDone, onEnter, autoStart, exact }: { target: string; seconds?: number; onDone: (r: Stats, ms: number, typed: string) => void; onEnter?: () => void; autoStart?: boolean; exact?: boolean }) {
  const [s, setS] = useState(empty)
  const [start, setStart] = useState(() => autoStart ? Date.now() : 0)
  const [now, setNow] = useState(start)
  const [pausedAt, setPausedAt] = useState(0)
  const done = useRef(false)
  const ms = start ? Math.min(now - start, seconds ? seconds * 1000 : Infinity) : 0
  const r = stats(s, target, ms)
  const finished = exact ? s.value === target : s.value.length === target.length
  const over = finished || !!(seconds && ms >= seconds * 1000)
  useEffect(() => {
    if (!start || pausedAt || over) return
    const t = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(t)
  }, [start, pausedAt, over])
  useEffect(() => {
    if (!done.current && start && over) { done.current = true; onDone(r, ms, s.value) }
  })
  const clock = Math.ceil(seconds ? seconds - ms / 1000 : ms / 1000)
  return <div className="space-y-4">
    <dl className="grid grid-cols-4 gap-3 text-center">
      {Object.entries({ [seconds ? 'Time left' : 'Time']: clock + 's', Speed: r.wpm + ' WPM', Accuracy: r.accuracy + '%', Errors: r.errors })
        .map(([k, v]) => <div key={k} className="card p-3"><dt className="text-xs text-slate-500">{k}</dt><dd className="text-xl font-bold text-blue-800 sm:text-2xl">{v}</dd></div>)}
    </dl>
    <progress className="w-full" max={target.length} value={s.value.length} />
    <div className="card relative min-h-52 p-6 focus-within:ring-4 focus-within:ring-blue-300 sm:p-10">
      <p aria-hidden className="font-mono text-2xl leading-loose whitespace-pre-wrap text-slate-400 sm:text-3xl">
        {[...target].map((c, i) => <span key={i} className={i < s.value.length ? (s.value[i] === c ? 'text-slate-900' : 'rounded bg-red-200 text-red-700') : i === s.value.length ? 'rounded bg-blue-200 text-slate-900' : ''}>{c}</span>)}
      </p>
      <textarea autoFocus aria-label={`Type this text: ${target}`} className="absolute inset-0 h-full w-full cursor-text resize-none opacity-0" value={s.value} readOnly={over || !!pausedAt}
        spellCheck={false} autoCorrect="off" autoCapitalize="off" autoComplete="off" onPaste={e => e.preventDefault()} onDrop={e => e.preventDefault()}
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) onEnter?.() } }}
        onChange={e => { if (!start) { const t = Date.now(); setStart(t); setNow(t) } else setNow(Date.now()); setS(step(s, e.target.value, target)) }} />
    </div>
    <p className="text-center text-sm text-slate-500">{pausedAt ? 'Paused.' : exact && !finished && s.value.length === target.length ? 'Fix the red letters using Backspace.' : 'Click the text and start typing.'}</p>
    {!seconds && <Keyboard next={target[s.value.length]} />}
    {!seconds && start > 0 && !over && <button className="underline" onClick={() => {
      const t = Date.now()
      if (pausedAt) { setStart(start + t - pausedAt); setPausedAt(0) } else setPausedAt(t)
      setNow(t)
    }}>{pausedAt ? 'Resume' : 'Pause'}</button>}
  </div>
}