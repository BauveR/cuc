import type { Extra, Plan } from '@/content/budget-types'
import type { Quote, QuoteLine } from './types'

/** Redondeo a céntimos para que las sumas no arrastren error de coma flotante. */
export const round2 = (n: number): number => Math.round(n * 100) / 100
export const vatOf = (n: number, vat: number): number => round2(n * vat)
export const withVat = (n: number, vat: number): number => round2(n * (1 + vat))

/** 12 meses de una cuota con el descuento por pago adelantado. */
export const prepaidYear = (monthly: number, discount: number): number => round2(monthly * 12 * (1 - discount))

export interface QuoteTotals {
  /** Cuota de cada mes durante las 12 primeras mensualidades (0 si todo va prepagado). */
  readonly monthly: number
  /** Lo que se cobra al empezar. */
  readonly dueNow: number
  readonly firstYear: number
  /** Cuota mensual desde el mes 13: mantenimiento + mejoras mensuales. */
  readonly fromMonth13: number
  /** Coste de los meses 13–24: prepagado con descuento o 12 × fromMonth13. */
  readonly yearTwo: number
  readonly extrasOnce: number
  readonly extrasMonthly: number
  /** Mejoras mensuales del año 1 prepagadas (0 en 12 cuotas). */
  readonly extrasPrepaid: number
  /** Todo lo que se ahorra pagando por adelantado (paquete, mejoras y año 2). */
  readonly prepaySaving: number
}

export const lineAmounts = (line: QuoteLine, extra: Extra): { once: number; monthly: number } =>
  extra.billing === 'monthly'
    ? { once: 0, monthly: line.price * line.qty }
    : { once: line.price * line.qty, monthly: line.recurring * line.qty }

export const extrasSums = (quote: Quote, extras: ReadonlyMap<string, Extra>): { once: number; monthly: number } => {
  let once = 0
  let monthly = 0
  for (const line of quote.lines) {
    const extra = extras.get(line.extraId)
    if (!extra) continue
    const amounts = lineAmounts(line, extra)
    once += amounts.once
    monthly += amounts.monthly
  }
  return { once: round2(once), monthly: round2(monthly) }
}

export const quoteTotals = (quote: Quote, plan: Plan, extras: ReadonlyMap<string, Extra>): QuoteTotals => {
  const { once, monthly } = extrasSums(quote, extras)
  const d = quote.prepayDiscount
  const upfront = quote.payment === 'upfront'
  const extrasPrepaid = upfront ? prepaidYear(monthly, d) : 0
  const fromMonth13 = round2(plan.maintenance + monthly)
  const yearTwo = quote.prepayYearTwo ? prepaidYear(fromMonth13, d) : round2(fromMonth13 * 12)
  const yearTwoSaving = quote.prepayYearTwo ? fromMonth13 * 12 - yearTwo : 0
  const yearTwoNow = quote.prepayYearTwo ? yearTwo : 0
  return {
    monthly: upfront ? 0 : round2(plan.monthly + monthly),
    dueNow: round2((upfront ? plan.upfront + extrasPrepaid : plan.monthly + monthly) + once + yearTwoNow),
    firstYear: round2((upfront ? plan.upfront + extrasPrepaid : (plan.monthly + monthly) * 12) + once),
    fromMonth13,
    yearTwo,
    extrasOnce: once,
    extrasMonthly: monthly,
    extrasPrepaid,
    prepaySaving: round2(
      (upfront ? plan.monthly * 12 - plan.upfront + monthly * 12 - extrasPrepaid : 0) + yearTwoSaving,
    ),
  }
}
