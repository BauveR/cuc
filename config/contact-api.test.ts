import { describe, expect, it, vi } from 'vitest'
import { SITEVERIFY } from '../api/_turnstile.js'
import { POST, handle, limited } from '../api/contact.js'

const env = {
  RESEND_API_KEY: 'test-key',
  CONTACT_TO: 'equipo@cuchearts.test',
  CONTACT_FROM: 'CUC Hearts <web@cuchearts.test>',
  TURNSTILE_SECRET_KEY: 'secret-test',
}
const valid = { name: 'Ana Pérez', email: 'Ana@Empresa.test', company: 'Bar Ana', message: 'Quiero un agente para reservas.', market: 'mx' }
const human = { ...valid, turnstile: 'tok-123' }
let ip = 0
const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('https://cuchearts.test/api/contact', {
    method: 'POST',
    headers: {
      origin: 'https://cuchearts.test',
      'content-type': 'application/json',
      'x-forwarded-for': `10.0.0.${(ip += 1)}`,
      ...headers,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
/** Cloudflare responde `success` (por defecto, persona) y Resend 200. */
const ok = (success = true) =>
  vi.fn(async (url: RequestInfo | URL) => new Response(JSON.stringify(String(url) === SITEVERIFY ? { success } : {}), { status: 200 }))

describe('POST /api/contact', () => {
  it('verifica Turnstile y envía con Resend usando la clave del entorno', async () => {
    const send = ok()
    const res = await handle(post(human), env, send)
    expect(res.status).toBe(200)
    const [verifyUrl, verifyInit] = send.mock.calls[0] as unknown as [string, RequestInit]
    expect(verifyUrl).toBe(SITEVERIFY)
    expect(String(verifyInit.body)).toContain('secret=secret-test')
    expect(String(verifyInit.body)).toContain('response=tok-123')
    const [url, init] = send.mock.calls[1] as unknown as [string, RequestInit]
    expect(url).toBe('https://api.resend.com/emails')
    expect(init.headers).toMatchObject({ Authorization: 'Bearer test-key' })
  })

  it('falla cerrado sin configuración y solo acepta POST', async () => {
    expect((await handle(post(human), {}, ok())).status).toBe(503)
    expect((await handle(post(human), { ...env, TURNSTILE_SECRET_KEY: '' }, ok())).status).toBe(503)
    expect((await handle(new Request('https://cuchearts.test/api/contact'), env, ok())).status).toBe(405)
    expect((await POST(post(human))).status).toBe(503) // sin variables en el entorno de test
  })

  it('rechaza otros orígenes, tipos, cuerpos enormes o mal formados y datos inválidos', async () => {
    const send = ok()
    expect((await handle(post(human, { origin: 'https://otro.test' }), env, send)).status).toBe(403)
    expect((await handle(post(human, { 'content-type': 'text/plain' }), env, send)).status).toBe(415)
    expect((await handle(post({ ...valid, message: 'x'.repeat(9000) }), env, send)).status).toBe(413)
    expect((await handle(post('{no json'), env, send)).status).toBe(400)
    const bad = await handle(post({ ...valid, email: 'mal' }), env, send)
    expect(bad.status).toBe(400)
    expect(await bad.json()).toEqual({ error: 'invalid', fields: ['email'] })
    expect(send).not.toHaveBeenCalled()
  })

  it('a los bots les dice que sí, pero no envía nada', async () => {
    const send = ok()
    expect((await handle(post({ ...valid, website: 'x' }), env, send)).status).toBe(200)
    expect(send).not.toHaveBeenCalled()
  })

  it('sin token o si Cloudflare dice que no es una persona: 403 y no envía', async () => {
    const send = ok(false)
    expect((await handle(post(human), env, send)).status).toBe(403)
    expect(send).toHaveBeenCalledTimes(1) // solo la verificación
    expect((await handle(post(valid), env, ok())).status).toBe(403)
  })

  it('si Resend falla o no responde: 502', async () => {
    const resendDown = (fail: () => Promise<Response>) =>
      vi.fn(async (url: RequestInfo | URL) => (String(url) === SITEVERIFY ? new Response('{"success":true}') : fail()))
    expect((await handle(post(human), env, resendDown(async () => new Response('', { status: 500 })))).status).toBe(502)
    expect((await handle(post(human), env, resendDown(() => Promise.reject(new Error('red'))))).status).toBe(502)
  })

  it('limita las ráfagas por IP (5 cada 10 minutos)', () => {
    const results = Array.from({ length: 6 }, () => limited('192.0.2.9', 1_000))
    expect(results).toEqual([false, false, false, false, false, true])
    expect(limited('192.0.2.9', 1_000 + 11 * 60 * 1000)).toBe(false)
  })
})
