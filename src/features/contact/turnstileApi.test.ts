import { describe, expect, it } from 'vitest'
import { siteKey, TEST_SITE_KEY } from './turnstileApi'

describe('siteKey', () => {
  it('usa la clave configurada; en desarrollo sin clave, la de pruebas de Cloudflare', () => {
    expect(siteKey({ VITE_TURNSTILE_SITE_KEY: '0x4AAA', DEV: false })).toBe('0x4AAA')
    expect(siteKey({ DEV: true })).toBe(TEST_SITE_KEY)
  })

  it('en producción sin clave no hay widget (y la API rechaza: falla cerrado)', () => {
    expect(siteKey({ DEV: false })).toBe('')
  })
})
