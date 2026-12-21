import type { Extra, Plan } from '@/content/budget-types'
import { prepay } from '@/content/es/budget'
import { extrasSums, lineAmounts, prepaidYear, round2 } from './pricing'
import type { Quote } from './types'

export type RowKind = 'plan' | 'once' | 'monthly' | 'prepaid' | 'yearTwo'

/** Fila del documento de propuesta (importes sin IVA). */
export interface ProposalRow {
  readonly id: string
  readonly kind: RowKind
  readonly concept: string
  readonly qty: number
  readonly unit: number
  readonly amount: number
}

/**
 * Paquete primero; luego cada mejora, separando implantación y cuota mensual
 * (o sus 12 meses prepagados con descuento). Al final, el año 2 si se prepaga.
 */
export const proposalRows = (
  quote: Quote,
  plan: Plan,
  extras: ReadonlyMap<string, Extra>,
  yearTwoConcept: string = prepay.yearTwoConcept,
): ProposalRow[] => {
  const upfront = quote.payment === 'upfront'
  const rows: ProposalRow[] = [
    {
      id: plan.id,
      kind: 'plan',
      concept: plan.name,
      qty: upfront ? 1 : 12,
      unit: upfront ? plan.upfront : plan.monthly,
      amount: upfront ? plan.upfront : plan.monthly * 12,
    },
  ]
  for (const line of quote.lines) {
    const extra = extras.get(line.extraId)
    if (!extra) continue
    const { once, monthly } = lineAmounts(line, extra)
    if (once > 0) rows.push({ id: `${line.id}-once`, kind: 'once', concept: extra.name, qty: line.qty, unit: line.price, amount: once })
    if (monthly > 0) {
      const unit = extra.billing === 'monthly' ? line.price : line.recurring
      rows.push(
        upfront
          ? { id: `${line.id}-prepaid`, kind: 'prepaid', concept: extra.name, qty: line.qty, unit: prepaidYear(unit, quote.prepayDiscount), amount: prepaidYear(monthly, quote.prepayDiscount) }
          : { id: `${line.id}-monthly`, kind: 'monthly', concept: extra.name, qty: line.qty, unit, amount: monthly },
      )
    }
  }
  if (quote.prepayYearTwo) {
    const amount = prepaidYear(round2(plan.maintenance + extrasSums(quote, extras).monthly), quote.prepayDiscount)
    rows.push({ id: 'year-two', kind: 'yearTwo', concept: yearTwoConcept, qty: 1, unit: amount, amount })
  }
  return rows
}

/** Referencia legible y estable: P-AAAAMMDD-XXXX (fecha de alta + id del cliente). */
export const proposalReference = (quote: Quote, createdAt: string): string =>
  `P-${createdAt.slice(0, 10).replaceAll('-', '')}-${quote.clientId.replace(/[^a-z0-9]/gi, '').slice(-4).toUpperCase()}`

export const addDays = (date: Date, days: number): Date => new Date(date.getTime() + days * 86_400_000)

const longDate = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
export const formatDate = (date: Date): string => longDate.format(date)
