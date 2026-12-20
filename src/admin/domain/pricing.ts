import type { Extra, Plan } from '@/content/budget-types'
import type { Quote, QuoteLine } from './types'

/** Redondeo a céntimos para que las sumas no arrastren error de coma flotante. */
export const round2 = (n: number): number => Math.round(n * 100) / 100
export const vatOf = (n: number, vat: number): number => round2(n * vat)
export const withVat = (n: number, vat: number): number => round2(n * (1 + vat))

export interface QuoteTotals {
  /** Cuota de cada mes durante las 12 primeras mensualidades. */
  readonly monthly: number
  /** Lo que se cobra al empezar: pago único o primera cuota, más mejoras de pago único. */
  readonly dueNow: number
  readonly firstYear: number
  readonly fromMonth13: number
  readonly extrasOnce: number
  readonly extrasMonthly: number
  readonly upfrontSaving: number
}

export const lineAmounts = (line: QuoteLine, extra: Extra): { once: number; monthly: number } =>
  extra.billing === 'monthly'
    ? { once: 0, monthly: line.price * line.qty }
    : { once: line.price * line.qty, monthly: line.recurring * line.qty }

export const quoteTotals = (quote: Quote, plan: Plan, extras: ReadonlyMap<string, Extra>): QuoteTotals => {
  let once = 0
  let monthly = 0
  for (const line of quote.lines) {
    const extra = extras.get(line.extraId)
    if (!extra) continue
    const amounts = lineAmounts(line, extra)
    once += amounts.once
    monthly += amounts.monthly
  }
  const upfront = quote.payment === 'upfront'
  return {
    monthly: round2((upfront ? 0 : plan.monthly) + monthly),
    dueNow: round2((upfront ? plan.upfront : plan.monthly) + once + monthly),
    firstYear: round2((upfront ? plan.upfront : plan.monthly * 12) + once + monthly * 12),
    fromMonth13: round2(plan.maintenance + monthly),
    extrasOnce: round2(once),
    extrasMonthly: round2(monthly),
    upfrontSaving: round2(plan.monthly * 12 - plan.upfront),
  }
}
