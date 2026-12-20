import { describe, expect, it } from 'vitest'
import { extraById, planById } from './catalog'
import { amendmentCharges, contractMonth, daysBetween, dueDate, inGuarantee, planAmendment } from './contract'
import { contractSchedule } from './schedule'
import type { Amendment, Quote } from './types'

const quote = (patch: Partial<Quote> = {}): Quote => ({
  clientId: 'c', planId: 'es-basic', payment: 'monthly', status: 'accepted', prepayDiscount: 0.09, prepayYearTwo: false,
  lines: [], startDate: '2026-01-15', amendments: [], updatedAt: '', ...patch,
})
const users = { id: 'u', extraId: 'user', qty: 2, price: 10, recurring: 0 } // 20 €/mes
const source = { id: 's', extraId: 'source', qty: 1, price: 250, recurring: 0 }
const amend = (patch: Partial<Amendment> = {}): Amendment => ({ id: 'a1', date: '2026-06-20', lines: [users, source], spreadOnce: false, cancelledAt: '', ...patch })
const basic = planById.get('es-basic')
if (!basic) throw new Error('es-basic')
const charges = (q: Quote, a: Amendment) => amendmentCharges(q, planAmendment(q, a, extraById))

describe('fechas del contrato', () => {
  it('calcula el mes en curso respecto al día de la cuota', () => {
    expect(contractMonth('2026-01-15', '2026-01-15')).toBe(1)
    expect(contractMonth('2026-01-15', '2026-06-14')).toBe(5)
    expect(contractMonth('2026-01-15', '2026-06-20')).toBe(6)
    expect(contractMonth('2026-01-15', '2027-01-15')).toBe(13)
  })

  it('ajusta la cuota al último día del mes cuando no existe', () => {
    expect(dueDate('2026-01-31', 2)).toBe('2026-02-28')
    expect(dueDate('2026-01-31', 13)).toBe('2027-01-31')
  })

  it('mide la garantía de 30 días', () => {
    expect(daysBetween('2026-06-20', '2026-07-20')).toBe(30)
    expect(inGuarantee(amend(), '2026-07-20')).toBe(true)
    expect(inGuarantee(amend(), '2026-07-21')).toBe(false)
  })
})

describe('ampliación en el mes 6 (ejemplo del análisis)', () => {
  it('12 cuotas: 250 € al activar y +20 € en las cuotas 7–12; 45 €/mes desde el 13', () => {
    expect(charges(quote(), amend())).toMatchObject({ atActivation: 250, perCuota: 20, spreadInstallment: 0, fromMonth13: 20 })
    const { rows, after } = contractSchedule(quote({ amendments: [amend()] }), basic, extraById)
    expect(rows.map((r) => r.amount).slice(4, 8)).toEqual([109, 109 + 250, 129, 129])
    expect(rows[12]?.amount).toBe(45)
    expect(after).toBe(45)
  })

  it('pago único repartido: 41,67 € por cuota 7–12, con el redondeo en la última', () => {
    const q = quote({ amendments: [amend({ spreadOnce: true })] })
    expect(charges(q, amend({ spreadOnce: true }))).toMatchObject({ atActivation: 0, spreadInstallment: 41.67 })
    const rows = contractSchedule(q, basic, extraById).rows
    expect(rows[6]?.fromAmendments).toBe(61.67)
    expect(rows[11]?.fromAmendments).toBe(61.65)
    expect(rows.slice(6, 12).reduce((s, r) => s + r.fromAmendments, 0)).toBeCloseTo(370, 2)
  })

  it('año 1 prepagado: los 6 meses restantes por adelantado con su descuento', () => {
    expect(charges(quote({ payment: 'upfront' }), amend()).atActivation).toBe(250 + 109.2)
    expect(planAmendment(quote({ payment: 'upfront' }), amend({ spreadOnce: true }), extraById).spread).toBe(false)
  })

  it('año 2 prepagado: su parte de los meses 13–24 se cobra en el mes 13', () => {
    const q = quote({ prepayYearTwo: true, amendments: [amend()] })
    expect(charges(q, amend())).toMatchObject({ fromMonth13: 0, yearTwoPrepaid: 218.4, yearTwoAt: 13 })
    const rows = contractSchedule(q, basic, extraById).rows
    expect(rows[12]?.fromAmendments).toBe(218.4)
    expect(rows[13]?.amount).toBe(0)
  })
})

describe('casos límite', () => {
  it('con menos de 2 cuotas restantes la mejora mensual empieza en el mes 13', () => {
    const p = planAmendment(quote(), amend({ date: '2026-11-20' }), extraById) // mes 11
    expect([p.k, p.startMonth, p.spreadEligible]).toEqual([11, 13, false])
    expect(charges(quote(), amend({ date: '2026-11-20' })).perCuota).toBe(0)
  })

  it('en fase de mantenimiento se suma a la cuota desde el mes siguiente', () => {
    const p = planAmendment(quote(), amend({ date: '2027-03-20' }), extraById)
    expect([p.k, p.startMonth]).toEqual([15, 16])
    const rows = contractSchedule(quote({ amendments: [amend({ date: '2027-03-20' })] }), basic, extraById).rows
    expect([rows[14]?.amount, rows[15]?.amount]).toEqual([25 + 250, 45])
  })

  it('cancelada en garantía no cobra nada; después, lo mensual se corta en la siguiente cuota', () => {
    expect(planAmendment(quote(), amend({ cancelledAt: '2026-07-10' }), extraById).void).toBe(true)
    expect(charges(quote(), amend({ cancelledAt: '2026-07-10' })).atActivation).toBe(0)
    const late = amend({ cancelledAt: '2026-09-01' }) // mes 8
    const rows = contractSchedule(quote({ amendments: [late] }), basic, extraById)
    expect([rows.rows[7]?.amount, rows.rows[8]?.amount, rows.after]).toEqual([129, 109, 25])
  })
})
