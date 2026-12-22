import { db, env, hmac, json, must, razorpay, serve, settle } from '../_shared/http.ts'
serve(async (uid, b) => {
  const d = db()
  const cert = must(await d.from('certificates').select('certificate_number').eq('student_id', uid).maybeSingle())
  if (cert) return json({ certificate: cert.certificate_number })
  if (b.action === 'verify') {
    must(await d.from('payment_orders').select('id').eq('razorpay_order_id', b.orderId).eq('student_id', uid).single())
    if (await hmac(env('RAZORPAY_KEY_SECRET'), `${b.orderId}|${b.paymentId}`) !== b.signature) return json({ error: 'Bad signature' }, 400)
    return json({ certificate: await settle(b.orderId) })
  }
  const open = must(await d.from('payment_orders').select('razorpay_order_id').eq('student_id', uid))!
  for (const o of open) { const n = await settle(o.razorpay_order_id); if (n) return json({ certificate: n }) } // recovery
  if (b.action === 'status') return json({ certificate: null })
  const a = must(await d.from('exam_attempts').select('id').eq('student_id', uid).eq('passed', true).order('completed_at').limit(1).maybeSingle())
  if (!a) return json({ error: 'Pass the exam first' }, 403)
  let order = must(await d.from('payment_orders').select('razorpay_order_id').eq('exam_attempt_id', a.id).maybeSingle())?.razorpay_order_id
  if (!order) {
    order = (await razorpay('orders', { amount: 1900, currency: 'INR', receipt: a.id })).id
    must(await d.from('payment_orders').insert({ student_id: uid, exam_attempt_id: a.id, amount: 1900, razorpay_order_id: order }))
  }
  return json({ orderId: order, keyId: env('RAZORPAY_KEY_ID'), amount: 1900 })
})
