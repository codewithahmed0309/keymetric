export interface Cert { id: string; name: string; wpm: number; accuracy: number; date: string; paid: boolean }
const KEY = 'tc-cert'
export const loadCert = (): Cert | null => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null') } catch { return null } }
export const saveCert = (c: Cert) => { try { localStorage.setItem(KEY, JSON.stringify(c)) } catch { /* unavailable */ } }
/** A paid certificate is never replaced by a later attempt. */
export const recordPass = (old: Cert | null, wpm: number, accuracy: number): Cert =>
  old?.paid ? old : { id: 'DEMO-' + crypto.randomUUID().slice(0, 8).toUpperCase(), name: old?.name ?? '', wpm, accuracy, date: new Date().toISOString().slice(0, 10), paid: false }
export const validName = (n: string) => /^[A-Za-z][A-Za-z .'-]{1,49}$/.test(n.trim())
