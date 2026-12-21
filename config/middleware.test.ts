import { describe, expect, it } from 'vitest'
import { config, guard, isAuthorized } from '../middleware.ts'

const env = { ADMIN_USER: 'ana', ADMIN_PASSWORD: 's3cret:con:dos-puntos-ñ' }
const basic = (raw: string): string => `Basic ${Buffer.from(raw, 'utf8').toString('base64')}`
const req = (auth?: string): Request =>
  new Request('https://x.test/admin/', auth ? { headers: { authorization: auth } } : {})

describe('middleware del admin', () => {
  it('protege /admin y todo lo que cuelga de él', () => {
    expect(config.matcher).toEqual(['/admin', '/admin/:path*'])
  })

  it('falla cerrado si faltan las credenciales en el entorno', async () => {
    expect((await guard(req(basic('ana:x')), {})).status).toBe(503)
    expect((await guard(req(basic('ana:x')), { ADMIN_USER: 'ana' })).status).toBe(503)
  })

  it('pide credenciales y rechaza las incorrectas', async () => {
    const res = await guard(req(), env)
    expect(res.status).toBe(401)
    expect(res.headers.get('WWW-Authenticate')).toContain('Basic')
    expect((await guard(req(basic('ana:otra')), env)).status).toBe(401)
    expect((await guard(req(basic(`beto:${env.ADMIN_PASSWORD}`)), env)).status).toBe(401)
  })

  it('deja pasar con usuario y contraseña exactos (UTF-8 y dos puntos)', async () => {
    const res = await guard(req(basic(`ana:${env.ADMIN_PASSWORD}`)), env)
    expect(res.status).toBe(200)
    expect(res.headers.get('x-middleware-next')).toBe('1')
  })

  it('rechaza cabeceras mal formadas', async () => {
    expect(await isAuthorized('Bearer abc', 'ana', 'x')).toBe(false)
    expect(await isAuthorized('Basic %%%no-base64', 'ana', 'x')).toBe(false)
    expect(await isAuthorized(basic('sin-separador'), 'ana', 'x')).toBe(false)
  })
})
