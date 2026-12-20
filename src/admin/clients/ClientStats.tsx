import { MARKETS } from '@/content/budget-types'
import { leads, markets } from '@/content/es/budget'
import { NONE, extraById, formatMoney, planById, quoteTotals, type BudgetState, type Client, type Facet } from '../domain'

interface ClientStatsProps {
  readonly state: BudgetState
  readonly shown: readonly Client[]
  readonly bySource: readonly Facet[]
  readonly byCity: readonly Facet[]
  readonly byCampaign: readonly Facet[]
}

const PIPELINE = new Set(['sent', 'accepted'])

/** Año 1 de las propuestas enviadas y aceptadas del filtro, por moneda (nunca se mezclan). */
const pipeline = (state: BudgetState, clients: readonly Client[]): string => {
  const sums = { es: 0, mx: 0 }
  for (const c of clients) {
    const quote = state.quotes[c.id]
    const plan = quote && planById.get(quote.planId)
    if (quote && plan && PIPELINE.has(quote.status)) sums[c.market] += quoteTotals(quote, plan, extraById).firstYear
  }
  return MARKETS.map((m) => formatMoney(sums[m], markets[m])).join(' · ')
}

function Ranking({ title, items }: { readonly title: string; readonly items: readonly Facet[] }) {
  return (
    <div className="grid content-start gap-2">
      <h2 className="eyebrow">{title}</h2>
      <ol className="grid gap-1">
        {items.slice(0, 4).map((f) => (
          <li key={f.key} className="flex justify-between gap-4">
            <span className="truncate">{f.key === NONE ? leads.filters.none : f.label}</span>
            <span className="figure text-ink-muted">{f.count}</span>
          </li>
        ))}
        {items.length === 0 && <li className="text-ink-muted">—</li>}
      </ol>
    </div>
  )
}

export function ClientStats({ state, shown, bySource, byCity, byCampaign }: ClientStatsProps) {
  const t = leads.stats
  return (
    <section aria-label={t.shown} className="glass grid gap-8 p-7 md:grid-cols-2 xl:grid-cols-[1.2fr_1fr_1fr_1fr]">
      <div className="grid content-start gap-3">
        <p className="grid gap-1">
          <span className="eyebrow">{t.shown}</span>
          <span className="serif figure text-display">
            {shown.length}
            <span className="text-title text-ink-muted"> {t.of} {state.clients.length}</span>
          </span>
        </p>
        <p className="grid gap-1" title={t.firstYearHint}>
          <span className="eyebrow">{t.firstYear}</span>
          <span className="figure">{pipeline(state, shown)}</span>
        </p>
      </div>
      <Ranking title={t.bySource} items={bySource} />
      <Ranking title={t.byCity} items={byCity} />
      <Ranking title={t.byCampaign} items={byCampaign} />
    </section>
  )
}
