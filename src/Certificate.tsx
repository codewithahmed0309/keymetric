import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { certSvg, svgUrl } from './certArt'
import { Cert, loadCert, saveCert, validName } from './cert'

const btn = 'rounded-lg bg-blue-700 px-4 py-2 font-medium text-white disabled:opacity-50'

export async function download(c: Cert, demo = true) {
  const [{ jsPDF }, QR] = await Promise.all([import('jspdf'), import('qrcode')])
  const site = (import.meta.env.VITE_SITE_URL || location.origin).replace(/\/$/, '')
  const qr = await QR.toDataURL(`${site}/verify/${c.id}`, { margin: 1 })
  const img = new Image()
  img.src = svgUrl(certSvg({ ...c, qr, site: site.replace(/^https?:\/\//, ''), mark: demo ? 'DEMO SAMPLE, NOT A VALID CERTIFICATE' : undefined }))
  await img.decode()
  const canvas = document.createElement('canvas')
  canvas.width = 2376; canvas.height = 1680
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  const d = new jsPDF({ orientation: 'landscape', format: 'a4' })
  d.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, 297, 210)
  d.save(`${c.id}.pdf`)
}

export function Certificate({ eligible }: { eligible: boolean }) {
  const [c, setC] = useState(loadCert)
  const [msg, setMsg] = useState('')
  if (!eligible || !c) return <p>Complete all 20 lessons and pass the final exam to get your certificate.</p>
  const update = (n: Cert) => { setC(n); saveCert(n) }
  return <>
    <h1 className="text-3xl font-bold">Your certificate</h1>
    {!c.paid && <p>Congratulations! You passed the KeyMetric examination. Unlock your certificate for just ₹19.</p>}
    <label className="block">Name on certificate (English letters)
      <input className="mt-1 block w-full rounded border p-2" value={c.name} disabled={c.paid} onChange={e => update({ ...c, name: e.target.value })} /></label>
    <div className="relative overflow-hidden rounded-lg border-4 border-double border-blue-900 bg-white p-6 text-center">
      <div className={c.paid ? '' : 'blur-md select-none'}>
        <p className="font-bold">KeyMetric Certificate of Achievement</p><p className="my-3 font-serif text-3xl">{c.name || 'Your name'}</p>
        <p>{c.wpm} WPM, {c.accuracy}% accuracy, {c.date}</p><p>{c.id}</p>
      </div>
      {!c.paid && <p className="absolute inset-0 grid place-items-center text-xl font-bold">🔒 Locked</p>}
    </div>
    <p>Result: passed, {c.wpm} WPM, {c.accuracy}% accuracy. Status: {c.paid ? 'unlocked (demo)' : 'locked'}.</p>
    {c.paid ? <div className="flex gap-4">
      <button className={btn} onClick={() => download(c).catch(() => setMsg('PDF could not be created. Try again.'))}>Download PDF</button>
      <Link className="self-center underline" to={`/verify/${c.id}`}>Verify certificate</Link>
    </div> : <>
      <p className="font-bold text-red-700">DEMO PAYMENT — NO REAL MONEY CHARGED</p>
      <button className={btn} disabled={!validName(c.name)} onClick={() => update({ ...c, paid: true })}>PAY ₹19 & UNLOCK CERTIFICATE (demo)</button>{' '}
      <button className="underline" onClick={() => setMsg('Demo payment cancelled. The certificate is still locked.')}>Cancel</button>
    </>}
    <p role="status">{msg}</p>
  </>
}

export function Verify() {
  const { certificateId } = useParams()
  const c = loadCert()
  if (!c?.paid || c.id !== certificateId) return <h1 className="text-2xl font-bold">Invalid certificate</h1>
  return <><h1 className="text-2xl font-bold">Valid demo certificate</h1>
    <p>{c.name}, {c.id}, {c.wpm} WPM, {c.accuracy}% accuracy, {c.date}. Issued by KeyMetric. Demo only.</p></>
}