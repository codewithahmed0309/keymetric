import { Link } from 'react-router-dom'

const email = 'rahistore787@gmail.com'
const pages = {
  privacy: ['Privacy Policy', [
    ['What we collect', 'Your name, email address, lesson progress, exam results, and payment order and payment IDs. Passwords are stored in protected (hashed) form by our login provider.'],
    ['How we use it', 'To run your account, check exam results, issue and verify certificates, handle payments and answer support requests. We do not sell your data.'],
    ['Who processes it', 'Supabase (login and database), Vercel (website hosting) and Razorpay (payments). Card, UPI and bank details are entered with Razorpay and are not stored by KeyMetric.'],
    ['Public verification', 'Anyone with your certificate ID or QR code can see your name, certificate ID, typing speed, accuracy, exam date and certificate status.'],
    ['Your choices', 'Email us to see, correct or delete your data. Deleting it also ends certificate verification. Some payment records may be kept where the law requires. If you are under 18, use KeyMetric with a parent or guardian’s permission.']]],
  terms: ['Terms of Use', [
    ['The service', 'Lessons, practice and the exam are free. Unlocking a certificate costs ₹19, paid once, after you pass.'],
    ['Fair use', 'Use your own name and take the exam yourself. Bots, scripts or other cheating can lead to a certificate being revoked.'],
    ['About the certificate', 'It records your result in the KeyMetric typing exam. It is not a government or university qualification and does not guarantee a job or admission. The exam is not supervised.'],
    ['Changes', 'We may update lessons, exam requirements or these terms. The service may be unavailable at times.']]],
  refunds: ['Refund Policy', [
    ['When we refund', 'If money is taken but your certificate is not unlocked and we cannot fix it, or if you are charged more than once, we refund the extra or failed payment.'],
    ['When we do not', 'A successfully unlocked certificate is a digital product and is not refundable for a change of mind.'],
    ['How to ask', 'Email us within 7 days with your account email, payment date and Razorpay payment ID. Approved refunds go to the original payment method; your bank decides how long it takes to arrive.']]],
  contact: ['Contact Us', [
    ['KeyMetric is run by', 'Shaik Ahmed'],
    ['Email', email]]],
} as const

export type PageName = keyof typeof pages

export function Policy({ name }: { name: PageName }) {
  const [title, sections] = pages[name]
  return <article className="card space-y-4 p-6 sm:p-10">
    <h1 className="text-3xl font-bold">{title}</h1>
    <p className="text-sm text-slate-500">Last updated 22 December 2026</p>
    {sections.map(([h, text]) => <section key={h}><h2 className="font-bold">{h}</h2><p>{text}</p></section>)}
    <p>Questions: <a className="underline" href={`mailto:${email}`}>{email}</a></p>
  </article>
}

export function Footer() {
  return <footer className="flex flex-wrap justify-center gap-5 p-6 text-sm underline">
    {(Object.keys(pages) as PageName[]).map(k => <Link key={k} to={'/' + k}>{pages[k][0]}</Link>)}
  </footer>
}
