import { describe, expect, it } from 'vitest'
import { extraById, planById } from './catalog'
import { addDays, formatDate, proposalReference, proposalRows } from './proposal'
import type { Quote } from './types'

const quote = (patch: Partial<Quote>): Quote => ({
  clientId: 'abc-123-xyz9', planId: 'mx-agent', payment: 'monthly', status: 'draft', prepayDiscount: 0.09, prepayYearTwo: false, startDate: '', amendments: [], lines: [], updatedAt: '', ...patch,
})
const agent = planById.get('mx-agent')
if (!agent) throw new Error('mx-agent')

describe('proposalRows', () => {
  it('en 12 cuotas el paquete figura como 12 × cuota', () => {
    expect(proposalRows(quote({}), agent, extraById)).toEqual([
      { id: 'mx-agent', kind: 'plan', concept: agent.name, qty: 12, unit: 990, amount: 11880 },
    ])
  })

  it('separa implantación y cuota de un agente adicional y omite mejoras retiradas', () => {
    const lines = [
      { id: 'l1', extraId: 'agent', qty: 2, price: 6500, recurring: 250 },
      { id: 'l2', extraId: 'user', qty: 3, price: 150, recurring: 0 },
      { id: 'l3', extraId: 'retirada', qty: 1, price: 1, recurring: 0 },
    ]
    const rows = proposalRows(quote({ payment: 'upfront', lines }), agent, extraById)
    expect(rows.map((r) => [r.kind, r.qty, r.unit, r.amount])).toEqual([
      ['plan', 1, 10890, 10890],
      ['once', 2, 6500, 13000],
      ['prepaid', 2, 2730, 5460], // 250 × 12 × 0,91
      ['prepaid', 3, 1638, 4914],
    ])
  })

  it('en 12 cuotas las mejoras van mensuales y el año 2 prepagado cierra la tabla', () => {
    const lines = [{ id: 'l1', extraId: 'user', qty: 1, price: 150, recurring: 0 }]
    const rows = proposalRows(quote({ lines, prepayYearTwo: true, prepayDiscount: 0 }), agent, extraById, 'Año 2')
    expect(rows.slice(1).map((r) => [r.kind, r.concept, r.amount])).toEqual([
      ['monthly', 'Usuario adicional', 150],
      ['yearTwo', 'Año 2', (250 + 150) * 12],
    ])
  })
})

describe('utilidades de la propuesta', () => {
  it('genera una referencia estable', () => {
    expect(proposalReference(quote({}), '2026-12-20T10:00:00Z')).toBe('P-20261220-XYZ9')
  })

  it('suma días y formatea la fecha en largo', () => {
    expect(formatDate(addDays(new Date('2026-12-20T12:00:00Z'), 30))).toBe('19 de enero de 2027')
  })
})
