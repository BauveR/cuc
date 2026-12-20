import type { Extra, Plan } from '@/content/budget-types'
import { contract } from '@/content/es/budget'
import { amendmentCharges, dueDate, planAmendment } from './contract'
import { extrasSums, prepaidYear, round2 } from './pricing'
import type { Quote } from './types'

const { year, horizon } = contract.rules

export interface ScheduleRow {
  readonly n: number
  readonly date: string
  /** Cobro del mes sin IVA (contrato + ampliaciones). */
  readonly amount: number
  /** Parte del cobro que viene de ampliaciones. */
  readonly fromAmendments: number
}

export interface Schedule {
  readonly rows: readonly ScheduleRow[]
  /** Cuota mensual desde el mes 25 (mantenimiento + mensuales activas). */
  readonly after: number
}

/** Cobro del contrato original en la cuota n. */
const baseCharge = (quote: Quote, plan: Plan, extras: ReadonlyMap<string, Extra>, n: number): number => {
  const { once, monthly } = extrasSums(quote, extras)
  const d = quote.prepayDiscount
  const upfront = quote.payment === 'upfront'
  if (n === 1) {
    const yearTwo = quote.prepayYearTwo ? prepaidYear(plan.maintenance + monthly, d) : 0
    return (upfront ? plan.upfront + prepaidYear(monthly, d) : plan.monthly + monthly) + once + yearTwo
  }
  if (n <= year) return upfront ? 0 : plan.monthly + monthly
  return quote.prepayYearTwo && n <= 2 * year ? 0 : plan.maintenance + monthly
}

/** Calendario de 24 cuotas con el contrato y todas sus ampliaciones. */
export const contractSchedule = (quote: Quote, plan: Plan, extras: ReadonlyMap<string, Extra>): Schedule => {
  const plans = quote.amendments.map((a) => planAmendment(quote, a, extras)).filter((p) => !p.void)
  const rows = Array.from({ length: horizon }, (_, i) => {
    const n = i + 1
    let extra = 0
    for (const p of plans) {
      const c = amendmentCharges(quote, p)
      const active = n >= p.startMonth && n <= p.endMonth
      if (n === p.k) extra += c.atActivation
      if (active && n <= year) extra += c.perCuota
      if (active && n > year && !(quote.prepayYearTwo && n <= 2 * year)) extra += c.fromMonth13
      if (n === c.yearTwoAt && c.yearTwoAt > p.k && p.endMonth >= year + 1) extra += c.yearTwoPrepaid
      if (p.spread && n > p.k && n <= year) {
        const last = n === year
        extra += last ? round2(p.once - c.spreadInstallment * (year - p.k - 1)) : c.spreadInstallment
      }
    }
    return { n, date: dueDate(quote.startDate, n), amount: round2(baseCharge(quote, plan, extras, n) + extra), fromAmendments: round2(extra) }
  })
  const after = plans.reduce((sum, p) => (p.endMonth === Infinity ? sum + p.monthly : sum), baseCharge(quote, plan, extras, horizon + 1))
  return { rows, after: round2(after) }
}
