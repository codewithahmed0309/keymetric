export interface User { name: string; email: string }
export interface Activity { sessions: number; best: number; latest: number }
export const read = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') ?? d } catch { return d } }
export const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* unavailable */ } }
export const addSession = (a: Activity, wpm: number, accuracy: number): Activity =>
  ({ sessions: a.sessions + 1, best: Math.max(a.best, wpm), latest: accuracy })
export const record = (wpm: number, accuracy: number) =>
  write('tc-activity', addSession(read('tc-activity', { sessions: 0, best: 0, latest: 0 }), wpm, accuracy))
export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
