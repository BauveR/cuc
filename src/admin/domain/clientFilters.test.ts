import { describe, expect, it } from 'vitest'
import { extraById } from './catalog'
import { planAssignment } from './assign'
import { NONE, campaignKey, campaignLabel, cityKey, emptyFilters, facet, filterClients, localDay, presetRange } from './clientFilters'
import type { BudgetState, Client, Quote } from './types'

const client = (id: string, patch: Partial<Client> = {}): Client => ({
  id, name: id, company: '', email: '', market: 'es', city: '', source: 'web', campaign: '', createdAt: '2026-12-10T12:00:00Z', ...patch,
})
const quote = (clientId: string, patch: Partial<Quote> = {}): Quote => ({
  clientId, planId: 'es-basic', payment: 'monthly', status: 'draft', prepayDiscount: 0.09, prepayYearTwo: false, startDate: '', amendments: [], lines: [], updatedAt: '', ...patch,
})
const state: BudgetState = {
  clients: [
    client('ana', { city: 'Madrid', company: 'Óptica Sol', campaign: 'https://x.com/p?utm_campaign=navidad' }),
    client('beto', { city: ' madrid ', source: 'ads', campaign: 'https://www.x.com/landing?utm_campaign=navidad&utm_source=ig', createdAt: '2026-11-02T12:00:00Z' }),
    client('caro', { market: 'mx', city: 'CDMX', source: 'referral', createdAt: '2026-01-15T12:00:00Z' }),
  ],
  quotes: { ana: quote('ana', { status: 'sent' }), beto: quote('beto'), caro: quote('caro', { planId: 'mx-agent', status: 'accepted' }) },
}
const ids = (f = {}) => filterClients(state, { ...emptyFilters, ...f }).map((c) => c.id)

describe('filterClients', () => {
  it('filtra por texto, mercado, fuente y estado', () => {
    expect(ids({ query: 'óptica' })).toEqual(['ana'])
    expect(ids({ market: 'mx' })).toEqual(['caro'])
    expect(ids({ source: 'ads' })).toEqual(['beto'])
    expect(ids({ status: 'sent' })).toEqual(['ana'])
  })

  it('agrupa procedencia sin importar mayúsculas ni espacios, y filtra «sin dato»', () => {
    expect(ids({ city: 'madrid' })).toEqual(['ana', 'beto'])
    expect(ids({ campaign: NONE })).toEqual(['caro'])
  })

  it('trata dos URLs con la misma utm_campaign como el mismo link', () => {
    expect(ids({ campaign: 'navidad' })).toEqual(['ana', 'beto'])
  })

  it('filtra por rango de fechas inclusivo', () => {
    expect(ids({ from: '2026-11-02', to: '2026-12-10' })).toEqual(['ana', 'beto'])
    expect(ids({ to: '2026-06-30' })).toEqual(['caro'])
  })
})

describe('utilidades', () => {
  it('calcula los periodos rápidos', () => {
    const now = new Date('2026-12-20T12:00:00')
    expect(presetRange('d7', now)).toEqual({ from: '2026-12-14', to: '2026-12-20' })
    expect(presetRange('d30', now)).toEqual({ from: '2026-11-21', to: '2026-12-20' })
    expect(presetRange('month', now)).toEqual({ from: '2026-12-01', to: '2026-12-20' })
    expect(presetRange('year', now)).toEqual({ from: '2026-01-01', to: '2026-12-20' })
    expect(presetRange('all', now)).toEqual({ from: '', to: '' })
    expect(localDay(now)).toBe('2026-12-20')
  })

  it('etiqueta links: utm_campaign, dominio y ruta, o texto libre', () => {
    expect(campaignLabel('https://www.x.com/landing')).toBe('x.com/landing')
    expect(campaignLabel('https://x.com/')).toBe('x.com')
    expect(campaignLabel('  feria-bcn ')).toBe('feria-bcn')
  })

  it('cuenta por grupo de más a menos', () => {
    expect(facet(state.clients, cityKey, (c) => c.city.trim())).toEqual([
      { key: 'madrid', label: 'Madrid', count: 2 },
      { key: 'cdmx', label: 'CDMX', count: 1 },
    ])
    expect(facet(state.clients, campaignKey, (c) => campaignLabel(c.campaign))[0]).toMatchObject({ key: 'navidad', count: 2 })
  })
})

describe('planAssignment', () => {
  it('asigna con el precio sugerido de cada mercado, sin duplicar; las aceptadas reciben una ampliación', () => {
    const extra = extraById.get('user')
    if (!extra) throw new Error('user')
    const withUser: BudgetState = {
      ...state,
      quotes: { ...state.quotes, beto: quote('beto', { lines: [{ id: 'x', extraId: 'user', qty: 1, price: 10, recurring: 0 }] }) },
    }
    const plan = planAssignment(withUser, ['ana', 'beto', 'caro', 'fantasma'], extra, '2026-12-20')
    expect(plan.items.map((i) => [i.clientId, i.line.price])).toEqual([['ana', 10]])
    expect([plan.had, plan.locked]).toEqual([1, 1]) // caro: aceptada sin fecha de inicio
    const started: BudgetState = { ...withUser, quotes: { ...withUser.quotes, caro: quote('caro', { planId: 'mx-agent', status: 'accepted', startDate: '2026-06-01' }) } }
    const again = planAssignment(started, ['caro'], extra, '2026-12-20')
    expect(again.amendments[0]?.amendment).toMatchObject({ date: '2026-12-20', spreadOnce: false, cancelledAt: '', lines: [{ price: 150 }] })
    const lost: BudgetState = { ...started, quotes: { ...started.quotes, caro: { ...quote('caro'), status: 'lost' } } }
    expect(planAssignment(lost, ['caro'], extra, '2026-12-20').locked).toBe(1)
  })
})
