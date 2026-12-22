import { describe, expect, it } from 'vitest'
import { summaryRows, type Quote } from '../domain'
import { summaryLabel } from './summaryLabel'

const quote = (patch: Partial<Quote>) => ({ payment: 'upfront', prepayYearTwo: false, ...patch }) as Quote

describe('resumen de importes', () => {
  it('sin año 2: el primer cobro encabeza', () => {
    const q = quote({})
    expect(summaryRows(q)).toEqual(['dueNow', 'firstYear', 'fromMonth13'])
    expect(summaryLabel('dueNow', q)).toBe('Primer cobro')
  })

  it('con año 2 prepagado: el primer cobro va al final y dice qué suma', () => {
    const q = quote({ prepayYearTwo: true, payment: 'monthly' })
    expect(summaryRows(q)).toEqual(['monthly', 'firstYear', 'yearTwo', 'dueNow'])
    expect(summaryLabel('dueNow', q)).toBe('Primer cobro (año 1 + año 2)')
    expect(summaryLabel('yearTwo', q)).toBe('Año 2 por adelantado (meses 13–24)')
  })
})
