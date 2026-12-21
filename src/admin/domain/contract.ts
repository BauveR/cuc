import type { Extra } from '@/content/budget-types'
import { contract } from '@/content/es/budget'
import { extrasSums, round2 } from './pricing'
import type { Amendment, Quote } from './types'

const { guaranteeDays, minProrateCuotas, minSpreadCuotas, year } = contract.rules

const parts = (day: string) => day.split('-').map(Number) as [number, number, number]
const utc = (day: string) => {
  const [y, m, d] = parts(day)
  return Date.UTC(y, m - 1, d)
}
export const daysBetween = (a: string, b: string): number => Math.round((utc(b) - utc(a)) / 86_400_000)

/** Mes del contrato (1…) en curso ese día: la cuota n vence en inicio + (n − 1) meses. */
export const contractMonth = (start: string, day: string): number => {
  const [ay, am, ad] = parts(start)
  const [by, bm, bd] = parts(day)
  return Math.max(1, (by - ay) * 12 + (bm - am) - (bd < ad ? 1 : 0) + 1)
}

/** Fecha de la cuota n; si el día no existe en ese mes, el último día del mes. */
export const dueDate = (start: string, n: number): string => {
  const [y, m, d] = parts(start)
  const first = new Date(Date.UTC(y, m - 1 + (n - 1), 1))
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate()
  first.setUTCDate(Math.min(d, last))
  return first.toISOString().slice(0, 10)
}

export interface AmendmentPlan {
  /** Mes del contrato en que se activa. */
  readonly k: number
  /** Primera cuota en la que entra lo mensual. */
  readonly startMonth: number
  readonly monthly: number
  readonly once: number
  readonly spread: boolean
  readonly spreadEligible: boolean
  /** Última cuota con lo mensual (Infinity si sigue activa). */
  readonly endMonth: number
  /** Cancelada dentro de la garantía: no genera ningún cobro. */
  readonly void: boolean
}

export const planAmendment = (quote: Quote, a: Amendment, extras: ReadonlyMap<string, Extra>): AmendmentPlan => {
  const k = contractMonth(quote.startDate, a.date)
  const remaining = year - k
  const { once, monthly } = extrasSums({ ...quote, lines: a.lines }, extras)
  const spreadEligible = quote.payment === 'monthly' && remaining >= minSpreadCuotas
  const voided = a.cancelledAt !== '' && daysBetween(a.date, a.cancelledAt) <= guaranteeDays
  return {
    k,
    startMonth: k < year && remaining < minProrateCuotas ? year + 1 : k + 1,
    monthly,
    once,
    spread: a.spreadOnce && spreadEligible && once > 0,
    spreadEligible,
    endMonth: a.cancelledAt && !voided ? contractMonth(quote.startDate, a.cancelledAt) : Infinity,
    void: voided,
  }
}

export interface AmendmentCharges {
  readonly atActivation: number
  /** Lo que se suma a cada cuota del año 1 (12 cuotas), desde startMonth. */
  readonly perCuota: number
  readonly spreadInstallment: number
  /** Lo que se suma al mes desde el mes 13 (0 si el año 2 va prepagado). */
  readonly fromMonth13: number
  /** Parte del año 2 prepagada con descuento y el mes en que se cobra. */
  readonly yearTwoPrepaid: number
  readonly yearTwoAt: number
}

/** Cobros de una ampliación según la forma de pago del contrato. */
export const amendmentCharges = (quote: Quote, p: AmendmentPlan): AmendmentCharges => {
  const empty = { atActivation: 0, perCuota: 0, spreadInstallment: 0, fromMonth13: 0, yearTwoPrepaid: 0, yearTwoAt: 0 }
  if (p.void) return empty
  const pre = (months: number) => round2(p.monthly * months * (1 - quote.prepayDiscount))
  const y1Months = p.startMonth <= year ? year - p.startMonth + 1 : 0
  const y2Months = p.startMonth <= year ? year : Math.max(0, 2 * year - p.startMonth + 1)
  const y1Prepaid = quote.payment === 'upfront' ? pre(y1Months) : 0
  const yearTwoPrepaid = quote.prepayYearTwo ? pre(y2Months) : 0
  const y2Now = p.startMonth > year
  return {
    atActivation: round2((p.spread ? 0 : p.once) + y1Prepaid + (y2Now ? yearTwoPrepaid : 0)),
    perCuota: quote.payment === 'monthly' && y1Months > 0 ? p.monthly : 0,
    spreadInstallment: p.spread ? round2(p.once / (year - p.k)) : 0,
    fromMonth13: quote.prepayYearTwo ? 0 : p.monthly,
    yearTwoPrepaid,
    yearTwoAt: yearTwoPrepaid > 0 ? (y2Now ? p.k : year + 1) : 0,
  }
}

export const inGuarantee = (a: Amendment, today: string): boolean =>
  a.cancelledAt === '' && daysBetween(a.date, today) <= guaranteeDays
