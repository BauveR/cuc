import type { Market, QuoteStatus } from '@/content/budget-types'
import { extraById, planById } from './catalog'
import { quoteTotals } from './pricing'
import type { BudgetState } from './types'

export interface MarketSummary {
  readonly clients: number
  /** Suma de la cuota mensual (meses 1–12) de las propuestas aceptadas. */
  readonly recurring: number
  /** Total año 1 de las propuestas enviadas y aceptadas. */
  readonly pipeline: number
  readonly byStatus: Readonly<Record<QuoteStatus, number>>
}

const IN_PIPELINE: ReadonlySet<QuoteStatus> = new Set(['sent', 'accepted'])

export const summarize = (state: BudgetState, market: Market): MarketSummary => {
  const byStatus: Record<QuoteStatus, number> = { draft: 0, sent: 0, accepted: 0, lost: 0 }
  let recurring = 0
  let pipeline = 0
  const clients = state.clients.filter((c) => c.market === market)
  for (const client of clients) {
    const quote = state.quotes[client.id]
    const plan = quote && planById.get(quote.planId)
    if (!quote || !plan) continue
    byStatus[quote.status] += 1
    const totals = quoteTotals(quote, plan, extraById)
    if (quote.status === 'accepted') recurring += totals.monthly
    if (IN_PIPELINE.has(quote.status)) pipeline += totals.firstYear
  }
  return { clients: clients.length, recurring, pipeline, byStatus }
}
