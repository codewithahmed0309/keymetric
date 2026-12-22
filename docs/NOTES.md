# Architecture and testing notes
- `src/engine.ts`: typing and pass rules. Net WPM = correct characters / 5 / minutes. Gross uses all characters. Accuracy = correct keystrokes / all keystrokes.
- A lesson needs all 3 exercises at 90% accuracy, in order. Final exam opens after 20 lessons.
- Preview data lives in localStorage and is never proof of a pass or payment.
- `supabase/`: server scoring, RLS and payment checks. The frontend is not connected to it yet.

## Manual checks still needed
Register, log out, log in; finish a lesson; pause and resume; pass and fail the exam; demo payment; open the PDF; verify page; change rules at `/admin`; phone layout.

## Vercel (only after real integration is tested)
Framework Vite, output `dist`, set the two `VITE_` variables, and rewrite all paths to `/index.html`.
