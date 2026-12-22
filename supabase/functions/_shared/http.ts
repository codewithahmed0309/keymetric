import { createClient } from 'npm:@supabase/supabase-js@2'
export const env = (k: string) => { const v = Deno.env.get(k); if (!v) throw new Error('missing ' + k); return v }
export const db = () => createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'))
const cors = { 'Access-Control-Allow-Origin': Deno.env.get('SITE_URL') ?? '', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info' }
export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: cors })
export function serve(fn: (uid: string, body: any) => Promise<Response>) {
  Deno.serve(async req => {
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors })
    try {
      const { data } = await db().auth.getUser(req.headers.get('Authorization')?.replace('Bearer ', '') ?? '')
      return data.user ? await fn(data.user.id, await req.json()) : json({ error: 'Log in first' }, 401)
    } catch (e) { console.error(e); return json({ error: 'Request failed' }, 500) }
  })
}
export const must = <T>(r: { data: T; error: unknown }) => { if (r.error) throw r.error; return r.data }
export const score = (typed: string, target: string, seconds: number) => {
  const ok = [...typed.slice(0, target.length)].filter((c, i) => c === target[i]).length
  return { wpm: Math.floor(ok / 5 / (seconds / 60)), accuracy: typed.length ? Math.floor(ok / typed.length * 1000) / 10 : 0, errors: typed.length - ok, completion: ok / target.length }
}
export async function hmac(secret: string, text: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('')
}
export async function razorpay(path: string, body?: unknown) {
  const r = await fetch('https://api.razorpay.com/v1/' + path, { method: body ? 'POST' : 'GET', body: body ? JSON.stringify(body) : undefined,
    headers: { Authorization: 'Basic ' + btoa(env('RAZORPAY_KEY_ID') + ':' + env('RAZORPAY_KEY_SECRET')), 'Content-Type': 'application/json' } })
  if (!r.ok) throw new Error('Razorpay ' + r.status)
  return r.json()
}
/** Fulfils only a captured INR 19 payment that belongs to the order. */
export async function settle(orderId: string) {
  const { items } = await razorpay(`orders/${orderId}/payments`)
  const p = items.find((x: any) => x.status === 'captured' && x.amount === 1900 && x.currency === 'INR' && x.order_id === orderId)
  return p ? must(await db().rpc('fulfil_payment', { p_order: orderId, p_payment: p.id })) : null
}
