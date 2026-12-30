import type { ContactField } from './useContactSubmit'

/** Mismos límites y formato que la API (api/_contact-form.js): lo comprueba validation.test. */
export const LIMITS: Readonly<Record<ContactField, readonly [number, number]>> = {
  name: [2, 80],
  email: [6, 254],
  company: [0, 120],
  message: [10, 2000],
}
export const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i

export type Issue = 'required' | 'short' | 'long' | 'noAt' | 'domain' | 'format'

/** Primer problema del valor de un campo, o null si vale (el email solo cuenta su formato). */
export const checkField = (field: ContactField, raw: string): Issue | null => {
  const value = raw.trim()
  const [min, max] = LIMITS[field]
  if (!value) return min > 0 ? 'required' : null
  if (value.length > max) return 'long'
  if (field === 'email') {
    if (!value.includes('@')) return 'noAt'
    if (!/@[^@]+\.[a-z]{2,}$/i.test(value)) return 'domain'
    return EMAIL.test(value) ? null : 'format'
  }
  return value.length < min ? 'short' : null
}

/** Dominios frecuentes en España y México, para detectar erratas (gmial.com → gmail.com). */
const DOMAINS = [
  'gmail.com', 'hotmail.com', 'hotmail.es', 'outlook.com', 'outlook.es', 'yahoo.com', 'yahoo.es',
  'yahoo.com.mx', 'icloud.com', 'live.com', 'msn.com', 'me.com', 'proton.me', 'protonmail.com',
  'telefonica.net', 'prodigy.net.mx',
]

/** Distancia de edición (inserción, borrado, cambio y trasposición de dos letras seguidas). */
const distance = (a: string, b: string): number => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) (d[0] as number[])[j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const row = d[i] as number[]
      const prev = d[i - 1] as number[]
      row[j] = Math.min((prev[j] as number) + 1, (row[j - 1] as number) + 1, (prev[j - 1] as number) + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j] as number, ((d[i - 2] as number[])[j - 2] as number) + 1)
    }
  }
  return (d[a.length] as number[])[b.length] as number
}

/** Email corregido si el dominio parece una errata de uno frecuente; si no, null. */
export const suggestEmail = (raw: string): string | null => {
  const value = raw.trim().toLowerCase()
  const at = value.lastIndexOf('@')
  if (at < 1) return null
  const domain = value.slice(at + 1)
  if (domain.length < 4 || DOMAINS.includes(domain)) return null
  const best = DOMAINS.map((d) => [d, distance(domain, d)] as const).sort((x, y) => x[1] - y[1])[0]
  return best && best[1] <= 2 ? `${value.slice(0, at)}@${best[0]}` : null
}
