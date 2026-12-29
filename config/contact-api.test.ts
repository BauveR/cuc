import { describe, expect, it, vi } from 'vitest'
import { contactEmail, parseContact } from '../api/_contact-form.js'
import { POST, handle, limited } from '../api/contact.js'

const env = { RESEND_API_KEY: 'test-key', CONTACT_TO: 'equipo@cuchearts.test', CONTACT_FROM: 'CUC Hearts <web@cuchearts.test>' }
const valid = { name: 'Ana Pérez', email: 'Ana@Empresa.test', company: 'Bar Ana', message: 'Quiero un agente para reservas.', market: 'mx' }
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
const ok = () => vi.fn(async () => new Response('{}', { status: 200 }))

describe('validación del formulario', () => {
  it('limpia, normaliza y acepta un envío correcto', () => {
    const parsed = parseContact({ ...valid, name: '  Ana   Pérez\u0007 ' })
    expect(parsed).toEqual({ ok: true, form: { ...valid, name: 'Ana Pérez', email: 'ana@empresa.test', services: [] } })
  })

  it('señala los campos que fallan y marca los bots (campo trampa)', () => {
    expect(parseContact({ name: 'A', email: 'no-es-email', message: 'corto' })).toEqual({
      ok: false,
      bot: false,
      fields: ['name', 'message', 'email'],
    })
    expect(parseContact(null)).toMatchObject({ ok: false, bot: false })
    expect(parseContact({ ...valid, website: 'http://spam.test' })).toEqual({ ok: false, bot: true, fields: [] })
  })

  it('el email es solo texto, va al equipo y se responde al visitante', () => {
    const parsed = parseContact(valid)
    if (!parsed.ok) throw new Error('debería ser válido')
    const mail = contactEmail(parsed.form, { from: env.CONTACT_FROM, to: env.CONTACT_TO })
    expect(mail).toMatchObject({ to: [env.CONTACT_TO], reply_to: 'ana@empresa.test', subject: 'Contacto web (MX): Ana Pérez' })
    expect(mail).not.toHaveProperty('html')
    expect(mail.text).toContain('Mercado: México')
  })

  it('los servicios marcados: solo ids conocidos, sin repetir, con su nombre en el email', () => {
    const parsed = parseContact({ ...valid, services: ['seo', 'ai', 'seo', 'hack', 42, '__proto__'] })
    if (!parsed.ok) throw new Error('debería ser válido')
    expect(parsed.form.services).toEqual(['seo', 'ai'])
    const mail = contactEmail(parsed.form, { from: env.CONTACT_FROM, to: env.CONTACT_TO })
    expect(mail.text).toContain('Servicios: SEO, IA aplicada')
  })
})

describe('POST /api/contact', () => {
  it('envía con Resend usando la clave del entorno', async () => {
    const send = ok()
    const res = await handle(post(valid), env, send)
    expect(res.status).toBe(200)
    const [url, init] = send.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://api.resend.com/emails')
    expect(init.headers).toMatchObject({ Authorization: 'Bearer test-key' })
  })

  it('falla cerrado sin configuración y solo acepta POST', async () => {
    expect((await handle(post(valid), {}, ok())).status).toBe(503)
    expect((await handle(new Request('https://cuchearts.test/api/contact'), env, ok())).status).toBe(405)
    expect((await POST(post(valid))).status).toBe(503) // sin variables en el entorno de test
  })

  it('rechaza otros orígenes, tipos, cuerpos enormes o mal formados y datos inválidos', async () => {
    const send = ok()
    expect((await handle(post(valid, { origin: 'https://otro.test' }), env, send)).status).toBe(403)
    expect((await handle(post(valid, { 'content-type': 'text/plain' }), env, send)).status).toBe(415)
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

  it('si Resend falla o no responde: 502', async () => {
    expect((await handle(post(valid), env, vi.fn(async () => new Response('', { status: 500 })))).status).toBe(502)
    expect((await handle(post(valid), env, vi.fn(() => Promise.reject(new Error('red'))))).status).toBe(502)
  })

  it('limita las ráfagas por IP (5 cada 10 minutos)', () => {
    const results = Array.from({ length: 6 }, () => limited('192.0.2.9', 1_000))
    expect(results).toEqual([false, false, false, false, false, true])
    expect(limited('192.0.2.9', 1_000 + 11 * 60 * 1000)).toBe(false)
  })
})
