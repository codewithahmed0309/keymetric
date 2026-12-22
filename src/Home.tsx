import { Link } from 'react-router-dom'
import { Keyboard } from './Keyboard'

const levels = [['Beginner', '1 to 5', 'Home row, finger placement and typing without looking.'], ['Basic', '6 to 10', 'All letter rows, capitals and numbers.'], ['Intermediate', '11 to 15', 'Punctuation, symbols, paragraphs and accuracy.'], ['Advanced', '16 to 20', 'Speed, long passages and exam preparation.']]
const faq = [['What is free?', 'Registration, all lessons, the exam, retakes and results.'], ['What costs ₹19?', 'Only unlocking your certificate after you pass.'], ['How do I pass?', 'Type at 20 WPM or more with 90% accuracy in the 5-minute exam.'], ['Can others check my certificate?', 'Yes, using its certificate ID or QR code.']]
const benefits = [['Save time', 'Write messages, notes and assignments faster.'], ['Make fewer errors', 'Accurate habits mean less correcting.'], ['Stay focused', 'Keep your eyes on your work, not your hands.']]

export function Home() {
  return <div className="space-y-12">
    <section className="hero grid items-center gap-8 md:grid-cols-2 md:p-10">
      <div className="space-y-4">
        <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">Type without looking down</h1>
        <p className="text-lg text-blue-100">20 guided lessons and a typing exam, free. Unlock your KeyMetric certificate for ₹19 after you pass.</p>
        <div className="flex flex-wrap gap-3"><Link className="btn bg-white text-blue-900" to="/register">Start learning</Link><Link className="btn border border-white" to="/verify">Verify a certificate</Link></div>
      </div>
      <div className="text-slate-900"><Keyboard next="f" /></div>
    </section>
    <section><h2 className="title">How it works</h2>
      <ol className="grid gap-4 md:grid-cols-3">{['Practise 20 lessons in order', 'Pass the 5-minute exam', 'Unlock and download your certificate'].map((s, i) => <li key={s} className="card p-5"><span className="text-3xl font-extrabold text-blue-600">{i + 1}</span><p className="font-semibold">{s}</p></li>)}</ol></section>
    <section><h2 className="title">Your learning path</h2>
      <div className="grid gap-4 sm:grid-cols-2">{levels.map(([n, r, d]) => <div key={n} className="card border-l-4 border-l-blue-600 p-5"><h3 className="text-lg font-bold">{n}</h3><p className="text-sm text-blue-800">Lessons {r}</p><p>{d}</p></div>)}</div></section>
    <section><h2 className="title">Why learn typing</h2>
      <div className="grid gap-4 md:grid-cols-3">{benefits.map(([h, d]) => <div key={h}><h3 className="font-bold">{h}</h3><p className="text-slate-600">{d}</p></div>)}</div></section>
    <section className="space-y-2"><h2 className="title">Questions</h2>{faq.map(([q, a]) => <details key={q} className="card p-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2">{a}</p></details>)}</section>
    <footer className="border-t pt-6 text-center text-sm text-slate-500">KeyMetric. Learn. Practice. Type. Achieve.</footer>
  </div>
}