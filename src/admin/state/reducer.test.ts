import { describe, expect, it } from 'vitest'
import type { Client } from '../domain'
import { summarize } from '../domain'
import { budgetReducer } from './reducer'
import { emptyState } from './storage'

const client = (id: string, market: Client['market']): Client => ({
  id, name: id, company: '', email: '', market, city: '', source: 'web', campaign: '', createdAt: '2026-12-20T00:00:00Z',
})
const line = { id: 'l1', extraId: 'user', qty: 1, price: 10, recurring: 0 }

describe('budgetReducer', () => {
  it('al añadir un cliente crea su propuesta con el primer paquete de su mercado', () => {
    const s = budgetReducer(emptyState(), { type: 'client/add', client: client('a', 'mx') })
    expect(s.quotes['a']).toMatchObject({ planId: 'mx-agent', payment: 'monthly', status: 'draft', lines: [] })
  })

  it('edita la propuesta y sus líneas', () => {
    let s = budgetReducer(emptyState(), { type: 'client/add', client: client('a', 'es') })
    s = budgetReducer(s, { type: 'quote/set', clientId: 'a', patch: { status: 'accepted', payment: 'upfront' } })
    s = budgetReducer(s, { type: 'line/add', clientId: 'a', line })
    s = budgetReducer(s, { type: 'line/update', clientId: 'a', lineId: 'l1', patch: { qty: 3 } })
    expect(s.quotes['a']).toMatchObject({ status: 'accepted', payment: 'upfront', lines: [{ qty: 3 }] })
    s = budgetReducer(s, { type: 'line/remove', clientId: 'a', lineId: 'l1' })
    expect(s.quotes['a']?.lines).toEqual([])
  })

  it('ignora cambios sobre propuestas inexistentes y borra cliente y propuesta juntos', () => {
    const base = budgetReducer(emptyState(), { type: 'client/add', client: client('a', 'es') })
    expect(budgetReducer(base, { type: 'line/add', clientId: 'zz', line })).toBe(base)
    const s = budgetReducer(base, { type: 'client/remove', id: 'a' })
    expect(s).toEqual(emptyState())
  })

  it('añade varias líneas de una vez (asignación en bloque)', () => {
    let s = budgetReducer(emptyState(), { type: 'client/add', client: client('a', 'es') })
    s = budgetReducer(s, { type: 'client/add', client: client('b', 'mx') })
    s = budgetReducer(s, { type: 'lines/add-many', items: [{ clientId: 'a', line }, { clientId: 'b', line: { ...line, id: 'l2' } }] })
    expect([s.quotes['a']?.lines.length, s.quotes['b']?.lines.length]).toEqual([1, 1])
  })

  it('resume la cartera por mercado', () => {
    let s = budgetReducer(emptyState(), { type: 'client/add', client: client('a', 'es') })
    s = budgetReducer(s, { type: 'client/add', client: client('b', 'es') })
    s = budgetReducer(s, { type: 'quote/set', clientId: 'a', patch: { status: 'accepted' } })
    s = budgetReducer(s, { type: 'quote/set', clientId: 'b', patch: { status: 'sent' } })
    expect(summarize(s, 'es')).toMatchObject({ clients: 2, recurring: 109, pipeline: 2616 })
    expect(summarize(s, 'mx').clients).toBe(0)
  })
})

describe('edición de clientes', () => {
  it('actualiza datos y, si cambia de mercado, reinicia paquete y mejoras', () => {
    let s = budgetReducer(emptyState(), { type: 'client/add', client: client('a', 'es') })
    s = budgetReducer(s, { type: 'line/add', clientId: 'a', line })
    s = budgetReducer(s, { type: 'client/update', id: 'a', patch: { city: 'Valencia', campaign: 'feria' } })
    expect(s.clients[0]).toMatchObject({ city: 'Valencia', campaign: 'feria', market: 'es' })
    expect(s.quotes['a']?.lines).toHaveLength(1)
    s = budgetReducer(s, { type: 'client/update', id: 'a', patch: { market: 'mx' } })
    expect(s.quotes['a']).toMatchObject({ planId: 'mx-agent', lines: [] })
  })

  it('no cambia el mercado de un contrato aceptado e ignora clientes inexistentes', () => {
    let s = budgetReducer(emptyState(), { type: 'client/add', client: client('a', 'es') })
    s = budgetReducer(s, { type: 'quote/set', clientId: 'a', patch: { status: 'accepted' } })
    s = budgetReducer(s, { type: 'client/update', id: 'a', patch: { market: 'mx', name: 'Nueva' } })
    expect(s.clients[0]).toMatchObject({ market: 'es', name: 'Nueva' })
    expect(s.quotes['a']?.planId).toBe('es-basic')
    expect(budgetReducer(s, { type: 'client/update', id: 'zz', patch: { name: 'x' } })).toBe(s)
  })
})
