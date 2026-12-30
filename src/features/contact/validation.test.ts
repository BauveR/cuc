import { describe, expect, it } from 'vitest'
import { parseContact } from '../../../api/_contact-form.js'
import { checkField, suggestEmail } from './validation'

describe('checkField', () => {
  it('obligatorios, mínimos y máximos con los límites de la API', () => {
    expect(checkField('name', '  ')).toBe('required')
    expect(checkField('name', 'A')).toBe('short')
    expect(checkField('name', 'Ana')).toBeNull()
    expect(checkField('company', '')).toBeNull() // opcional
    expect(checkField('company', 'x'.repeat(121))).toBe('long')
    expect(checkField('message', 'Hola')).toBe('short')
    expect(checkField('message', 'x'.repeat(2001))).toBe('long')
  })

  it('email: dice qué falta', () => {
    expect(checkField('email', 'ana.empresa.com')).toBe('noAt')
    expect(checkField('email', 'ana@empresa')).toBe('domain')
    expect(checkField('email', 'ana pérez@empresa.com')).toBe('format')
    expect(checkField('email', 'ana@empresa.com')).toBeNull()
  })

  it('acepta y rechaza lo mismo que la API', () => {
    const base = { name: 'Ana Pérez', email: 'ana@empresa.com', message: 'Quiero un agente para reservas.' }
    const samples = ['ana@empresa.com', 'a@b.co', 'ana@empresa', 'ana empresa@x.com', 'ana@@x.com', 'ana@x.c', 'ANA@EMPRESA.ES']
    for (const email of samples) {
      const api = parseContact({ ...base, email }) as { ok: boolean }
      expect(checkField('email', email) === null, email).toBe(api.ok)
    }
  })
})

describe('suggestEmail', () => {
  it('corrige erratas de dominios frecuentes', () => {
    expect(suggestEmail('ana@gmial.com')).toBe('ana@gmail.com')
    expect(suggestEmail('Ana@Hotmial.com')).toBe('ana@hotmail.com')
    expect(suggestEmail('ana@gmail.co')).toBe('ana@gmail.com')
    expect(suggestEmail('ana@outlok.es')).toBe('ana@outlook.es')
  })

  it('no toca dominios correctos ni los de empresa', () => {
    expect(suggestEmail('ana@gmail.com')).toBeNull()
    expect(suggestEmail('ana@cuchearts.com')).toBeNull()
    expect(suggestEmail('ana@empresa.es')).toBeNull()
    expect(suggestEmail('sin-arroba')).toBeNull()
  })
})
