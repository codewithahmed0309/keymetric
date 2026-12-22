import { env, hmac, settle } from '../_shared/http.ts'
Deno.serve(async req => {
  const raw = await req.text()
  if (await hmac(env('RAZORPAY_WEBHOOK_SECRET'), raw) !== req.headers.get('x-razorpay-signature')) return new Response('bad signature', { status: 400 })
  try {
    const order = JSON.parse(raw).payload?.payment?.entity?.order_id
    if (order) await settle(order)
    return new Response('ok')
  } catch (e) { console.error(e); return new Response('retry', { status: 500 }) }
})
