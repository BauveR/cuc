import { describe, expect, it, vi } from 'vitest'
import { emptyState, loadState, parseState, saveState, STORAGE_KEY } from './storage'

const valid = {
  clients: [{ id: 'a', name: 'Ana', company: '', email: '', market: 'es', createdAt: '' }],
  quotes: {
    a: { clientId: 'a', planId: 'es-basic', payment: 'monthly', status: 'draft', prepayDiscount: 0.09, prepayYearTwo: false, lines: [], updatedAt: '' },
  },
}

describe('storage', () => {
  it('lee un estado válido', () => {
    expect(parseState(JSON.stringify(valid))).toEqual(valid)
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
