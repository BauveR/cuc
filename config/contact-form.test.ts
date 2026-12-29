import { describe, expect, it, vi } from 'vitest'
import { contactEmail, parseContact } from '../api/_contact-form.js'
import { verifyHuman } from '../api/_turnstile.js'

const env = { CONTACT_TO: 'equipo@cuchearts.test', CONTACT_FROM: 'CUC Hearts <web@cuchearts.test>' }
const valid = { name: 'Ana Pérez', email: 'Ana@Empresa.test', company: 'Bar Ana', message: 'Quiero un agente para reservas.', market: 'mx' }
const ok = () => vi.fn(async () => new Response('{"success":true}', { status: 200 }))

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

describe('Turnstile', () => {
  it('tokens inválidos o Cloudflare caído = no', async () => {
    expect(await verifyHuman(undefined, 's', '1.2.3.4', ok())).toBe(false)
    expect(await verifyHuman('x'.repeat(3000), 's', '1.2.3.4', ok())).toBe(false)
    expect(await verifyHuman('t', 's', '1.2.3.4', vi.fn(() => Promise.reject(new Error('red'))))).toBe(false)
    expect(await verifyHuman('t', 's', '1.2.3.4', vi.fn(async () => new Response('no json')))).toBe(false)
  })

  it('Cloudflare confirma: sí', async () => {
    expect(await verifyHuman('t', 's', 'unknown', ok())).toBe(true)
  })
})
