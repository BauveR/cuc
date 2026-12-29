// @ts-check
/**
 * POST /api/contact: comprueba Cloudflare Turnstile y envía el formulario de
 * contacto al equipo con Resend. JavaScript ESM con APIs web estándar (como
 * middleware.js), sin SDK: dos fetch.
 * Entorno (Vercel, nunca VITE_*): RESEND_API_KEY, CONTACT_TO, CONTACT_FROM
 * (remitente del dominio verificado, p. ej. «CUC Hearts <web@cuchearts.com>»)
 * y TURNSTILE_SECRET_KEY. Sin ellas responde 503: falla cerrado.
 */
import { contactEmail, parseContact } from './_contact-form.js'
import { verifyHuman } from './_turnstile.js'

const MAX_BODY = 8 * 1024
const RATE = { max: 5, windowMs: 10 * 60 * 1000 }
/** Límite por IP en memoria: frena abusos en ráfaga dentro de una instancia (no es global). */
const hits = new Map()

/** @param {number} status @param {Record<string, unknown>} [body] */
const json = (status, body = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

/** @param {string} ip @param {number} now */
export const limited = (ip, now = Date.now()) => {
  const recent = (hits.get(ip) ?? []).filter((/** @type {number} */ t) => now - t < RATE.windowMs)
  hits.set(ip, [...recent, now])
  return recent.length >= RATE.max
}

/**
 * @param {Request} request
 * @param {Readonly<Record<string, string | undefined>>} env
 * @param {typeof fetch} [send]
 */
export const handle = async (request, env, send = fetch) => {
  if (request.method !== 'POST') return json(405, { error: 'method' })
  const key = env['RESEND_API_KEY']
  const to = env['CONTACT_TO']
  const from = env['CONTACT_FROM']
  const secret = env['TURNSTILE_SECRET_KEY']
  if (!key || !to || !from || !secret) return json(503, { error: 'not-configured' })

  // Solo desde nuestra propia web (el navegador siempre envía Origin en un POST).
  if (request.headers.get('origin') !== new URL(request.url).origin) return json(403, { error: 'origin' })
  if (!request.headers.get('content-type')?.startsWith('application/json')) return json(415, { error: 'type' })
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (limited(ip)) return json(429, { error: 'rate' })

  const raw = await request.text()
  if (raw.length > MAX_BODY) return json(413, { error: 'size' })
  /** @type {unknown} */
  let body
  try {
    body = JSON.parse(raw)
  } catch {
    return json(400, { error: 'invalid', fields: [] })
  }
  const parsed = parseContact(body)
  // Al bot se le responde como si hubiera ido bien: no aprende nada.
  if (!parsed.ok) return parsed.bot ? json(200, { ok: true }) : json(400, { error: 'invalid', fields: parsed.fields })
  const token = /** @type {Record<string, unknown>} */ (body)['turnstile']
  if (!(await verifyHuman(token, secret, ip, send))) return json(403, { error: 'captcha' })

  const res = await send('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(contactEmail(parsed.form, { from, to })),
  }).catch(() => null)
  return res?.ok ? json(200, { ok: true }) : json(502, { error: 'send' })
}

/** @type {{ process?: { env: Record<string, string | undefined> } }} */
const runtime = globalThis
/** @param {Request} request */
export function POST(request) {
  return handle(request, runtime.process?.env ?? {})
}
