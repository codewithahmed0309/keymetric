import { expect, test } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
// @ts-ignore Vite raw import
import sql from '../supabase/migrations/0001_init.sql?raw'

test('payment fulfilment needs a pass, is repeatable and is server-only', async () => {
  const db = new PGlite()
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql as 'select null::uuid';`)
  await db.exec(sql)
  const u = '00000000-0000-0000-0000-000000000001', a = '00000000-0000-0000-0000-000000000002'
  await db.exec(`insert into auth.users values('${u}','a@b.in','{"full_name":"Asha"}');
    insert into exam_attempts(id,student_id,passage,passed) values('${a}','${u}',0,false);
    insert into payment_orders(student_id,exam_attempt_id,amount,razorpay_order_id) values('${u}','${a}',1900,'o1')`)
  const pay = () => db.query<{ n: string }>(`select fulfil_payment('o1','p1') n`)
  await expect(pay()).rejects.toThrow('not eligible')
  await db.exec('update exam_attempts set passed=true')
  expect((await pay()).rows[0].n).toBe((await pay()).rows[0].n)
  await db.exec('set role authenticated')
  await expect(pay()).rejects.toThrow('permission denied')
}, 30000)
