# Supabase and Razorpay setup (not yet run against real services)
1. `npx supabase link --project-ref <ref>`, then `npx supabase db push`.
2. `npx supabase secrets set SITE_URL=... RAZORPAY_KEY_ID=... RAZORPAY_KEY_SECRET=... RAZORPAY_WEBHOOK_SECRET=...` (test keys first).
3. `npx supabase functions deploy`.
4. In Razorpay, add a webhook for `payment.captured` at `<project URL>/functions/v1/razorpay-webhook`; enable automatic capture.
5. Admin: insert your profile id into `admin_users` from the SQL editor.

Still to do: connect the frontend to these functions (start the exam at the first keystroke), seed `lessons` or drop admin lesson editing.
Server scoring sees only the final text, so mistakes fixed with Backspace are not counted, unlike the browser preview. Typed text can also be automated; this is not proctoring.

## This project
Project ref: `dwihdngmcpxsnuwbkqvj` (already in `.env.local`). Run `npx supabase login` first.
Set `SITE_URL=http://localhost:5173` while testing. In Supabase Auth URL settings, use that address as Site URL and allow `http://localhost:5173/reset`.
Delete `.env.local` to return to the offline preview.
