const rows = ['1234567890-=', 'qwertyuiop[]', "asdfghjkl;'", 'zxcvbnm,./']
const shifted: Record<string, string> = Object.fromEntries([...'!@#$%^&*()_+{}:"<>?'].map((c, i) => [c, "1234567890-=[];',./"[i]]))

export function Keyboard({ next = '' }: { next?: string }) {
  const key = shifted[next] ?? next.toLowerCase()
  const shift = next !== '' && (next in shifted || next !== next.toLowerCase())
  const cap = (on: boolean) => `rounded-md border border-b-4 py-2 text-center text-sm uppercase ${on ? 'border-blue-800 bg-blue-600 font-bold text-white' : 'border-slate-300 bg-white text-slate-700'}`
  return <div aria-hidden className="hidden space-y-1.5 rounded-2xl bg-slate-200 p-3 sm:block">
    {rows.map((r, i) => <div key={r} className="flex justify-center gap-1.5" style={{ paddingLeft: i * 18 }}>
      {[...r].map(c => <span key={c} className={`w-11 ${cap(c === key)} ${'fj'.includes(c) ? 'underline' : ''}`}>{c}</span>)}
    </div>)}
    <div className="flex justify-center gap-1.5"><span className={`w-24 ${cap(shift)}`}>shift</span><span className={`w-64 ${cap(next === ' ')}`}>space</span></div>
  </div>
}