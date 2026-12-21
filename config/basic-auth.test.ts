import { describe, expect, it } from 'vitest'
import { credentialsFrom, isAuthorized, notConfigured, unauthorized } from './basic-auth.ts'

const creds = { user: 'ana', password: 's3cret:con:dos-puntos' }
const basic = (raw: string): string => `Basic ${Buffer.from(raw).toString('base64')}`

describe('basic auth del admin', () => {
  it('cierra el admin si falta alguna variable', () => {
    expect(credentialsFrom({})).toBeNull()
    expect(credentialsFrom({ ADMIN_USER: 'ana' })).toBeNull()
    expect(credentialsFrom({ ADMIN_USER: 'ana', ADMIN_PASSWORD: 'x' })).toEqual({ user: 'ana', password: 'x' })
  })

  it('acepta solo usuario y contraseña exactos', () => {
    expect(isAuthorized(basic(`ana:${creds.password}`), creds)).toBe(true)
    expect(isAuthorized(basic('ana:otra'), creds)).toBe(false)
    expect(isAuthorized(basic(`beto:${creds.password}`), creds)).toBe(false)
  })

  it('rechaza cabeceras ausentes o mal formadas', () => {
    expect(isAuthorized(null, creds)).toBe(false)
    expect(isAuthorized('Bearer abc', creds)).toBe(false)
    expect(isAuthorized(basic('sin-separador'), creds)).toBe(false)
  })

  it('responde 401 con desafío y 503 sin configurar', () => {
    const res = unauthorized()
    expect(res.status).toBe(401)
    expect(res.headers.get('WWW-Authenticate')).toContain('Basic')
    expect(notConfigured().status).toBe(503)
  })
})
