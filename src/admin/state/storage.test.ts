import { describe, expect, it, vi } from 'vitest'
import { emptyState, loadState, parseState, saveState, STORAGE_KEY } from './storage'

const valid = {
  clients: [{ id: 'a', name: 'Ana', company: '', email: '', market: 'es', city: 'Madrid', source: 'web', campaign: '', createdAt: '2026-12-01T10:00:00.000Z' }],
  quotes: {
    a: { clientId: 'a', planId: 'es-basic', payment: 'monthly', status: 'draft', prepayDiscount: 0.09, prepayYearTwo: false, startDate: '', amendments: [], lines: [], updatedAt: '' },
  },
}

describe('storage', () => {
  it('lee un estado válido', () => {
    expect(parseState(JSON.stringify(valid))).toEqual(valid)
  })

  it('completa clientes antiguos sin procedencia', () => {
    const old = { id: 'a', name: 'Ana', market: 'mx', source: 'paloma' }
    const loaded = parseState(JSON.stringify({ clients: [old], quotes: {} }))
    expect(loaded.clients[0]).toMatchObject({ company: '', city: '', campaign: '', source: 'other', createdAt: '1970-01-01T00:00:00.000Z' })
  })

  it('completa propuestas antiguas con el pago adelantado por defecto y acota el descuento', () => {
    const old: Record<string, unknown> = { ...valid.quotes.a }
    delete old['prepayDiscount']
    delete old['prepayYearTwo']
    const loaded = parseState(JSON.stringify({ ...valid, quotes: { a: old } }))
    expect(loaded.quotes['a']).toMatchObject({ prepayDiscount: 0.09, prepayYearTwo: false })
    const greedy = parseState(JSON.stringify({ ...valid, quotes: { a: { ...old, prepayDiscount: 5 } } }))
    expect(greedy.quotes['a']?.prepayDiscount).toBe(0.3)
  })

  it('descarta JSON roto, formas extrañas y entradas inválidas', () => {
    expect(parseState(null)).toEqual(emptyState())
    expect(parseState('{nope')).toEqual(emptyState())
    expect(parseState('[]')).toEqual(emptyState())
    const dirty = { clients: [...valid.clients, { id: 'b', name: 'B', market: 'fr' }], quotes: { ...valid.quotes, b: {}, z: valid.quotes.a } }
    expect(parseState(JSON.stringify(dirty))).toEqual(valid)
  })

  it('guarda y carga desde localStorage', () => {
    saveState(valid as never)
    expect(localStorage.getItem(STORAGE_KEY)).toContain('Ana')
    expect(loadState()).toEqual(valid)
  })

  it('sobrevive a un almacenamiento bloqueado', () => {
    const blocked = { getItem: vi.fn(() => { throw new Error('x') }), setItem: vi.fn(() => { throw new Error('x') }) }
    expect(loadState(blocked as unknown as Storage)).toEqual(emptyState())
    expect(() => saveState(emptyState(), blocked as unknown as Storage)).not.toThrow()
  })
})
