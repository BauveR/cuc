import { describe, expect, it } from 'vitest'
import { extraById, newLine, planById, rangeStatus } from './catalog'
import { formatMoney, formatPercent } from './format'
import { quoteTotals, vatOf, withVat } from './pricing'
import type { Quote } from './types'
import { markets } from '@/content/es/budget'

const plan = (id: string) => {
  const found = planById.get(id)
  if (!found) throw new Error(id)
  return found
}
const extra = (id: string) => {
  const found = extraById.get(id)
  if (!found) throw new Error(id)
  return found
}
const quote = (patch: Partial<Quote> = {}): Quote => ({
  clientId: 'c', planId: 'es-basic', payment: 'monthly', status: 'draft', prepayDiscount: 0.09, prepayYearTwo: false, startDate: '', amendments: [], lines: [], updatedAt: '', ...patch,
})

describe('quoteTotals', () => {
  it('paquete básico España en 12 cuotas = 1.308 € el año 1 y 25 € desde el mes 13', () => {
    const t = quoteTotals(quote(), plan('es-basic'), extraById)
    expect(t).toMatchObject({ monthly: 109, dueNow: 109, firstYear: 1308, fromMonth13: 25, yearTwo: 300, prepaySaving: 0 })
  })

  it('pago único: sin cuota mensual y 1.190 € por adelantado', () => {
    const t = quoteTotals(quote({ payment: 'upfront' }), plan('es-basic'), extraById)
    expect(t).toMatchObject({ monthly: 0, dueNow: 1190, firstYear: 1190, prepaySaving: 118 })
  })

  it('pago completo del año 1: prepaga las mejoras mensuales con el descuento de la propuesta', () => {
    const lines = [{ ...newLine(extra('user'), 'es'), qty: 2 }] // 20 €/mes
    const t = quoteTotals(quote({ payment: 'upfront', prepayDiscount: 0.1, lines }), plan('es-basic'), extraById)
    expect(t).toMatchObject({ monthly: 0, extrasPrepaid: 216, dueNow: 1190 + 216, firstYear: 1406, fromMonth13: 45 })
    expect(t.prepaySaving).toBe(118 + 24)
  })

  it('año 2 por adelantado: mantenimiento y mejoras de los meses 13–24 en el primer cobro', () => {
    const lines = [newLine(extra('brand'), 'mx')] // 690 MXN/mes
    const t = quoteTotals(quote({ planId: 'mx-agent', prepayYearTwo: true, lines }), plan('mx-agent'), extraById)
    expect(t.fromMonth13).toBe(250 + 690)
    expect(t.yearTwo).toBe(10264.8) // 940 × 12 × 0,91
    expect(t.dueNow).toBe(990 + 690 + 10264.8)
    expect(t.firstYear).toBe((990 + 690) * 12)
    expect(t.prepaySaving).toBe(1015.2)
  })

  it('suma mejoras únicas, mensuales y la cuota de un agente adicional', () => {
    const lines = [newLine(extra('agent'), 'mx'), { ...newLine(extra('user'), 'mx'), qty: 2 }, newLine(extra('source'), 'mx')]
    const t = quoteTotals(quote({ planId: 'mx-combo', lines }), plan('mx-combo'), extraById)
    expect(t.extrasOnce).toBe(6500 + 4500)
    expect(t.extrasMonthly).toBe(250 + 300)
    expect(t.monthly).toBe(2990 + 550)
    expect(t.firstYear).toBe(2990 * 12 + 11000 + 550 * 12)
    expect(t.fromMonth13).toBe(690 + 550)
  })

  it('ignora líneas de mejoras que ya no existen en el catálogo', () => {
    const lines = [{ id: 'x', extraId: 'retirada', qty: 1, price: 999, recurring: 0 }]
    expect(quoteTotals(quote({ lines }), plan('es-basic'), extraById).extrasOnce).toBe(0)
  })
})

describe('utilidades', () => {
  it('calcula IVA sin errores de coma flotante', () => {
    expect(withVat(109, 0.21)).toBe(131.89)
    expect(vatOf(990, 0.16)).toBe(158.4)
  })

  it('clasifica un precio respecto a su rango', () => {
    const range = { min: 10, suggested: 12, max: 15 }
    expect([rangeStatus(9, range), rangeStatus(12, range), rangeStatus(16, range)]).toEqual(['below', 'within', 'above'])
  })

  it('formatea con agrupación de miles y la moneda detrás', () => {
    expect(formatMoney(1308, markets.es)).toBe('1.308\u00a0€')
    expect(formatMoney(1148.4, markets.mx)).toBe('1.148,40\u00a0MXN')
    expect(formatMoney(1308.004, markets.es)).toBe('1.308\u00a0€')
    expect(formatMoney(0.5, markets.es)).toBe('0,50\u00a0€')
    expect(formatPercent(0.095)).toBe('9,5\u00a0%')
  })
})
