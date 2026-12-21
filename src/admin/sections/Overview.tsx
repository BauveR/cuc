import { MARKETS, QUOTE_STATUSES } from '@/content/budget-types'
import { markets, ui } from '@/content/es/budget'
import { Money } from '../components/Money'
import { SectionHead } from '../components/SectionHead'
import { StatusChip } from '../components/StatusChip'
import { planById, summarize } from '../domain'
import type { BudgetStore } from '../state/useBudgetStore'

interface OverviewProps {
  readonly state: BudgetStore['state']
  readonly onOpen: (clientId: string) => void
}

export function Overview({ state, onOpen }: OverviewProps) {
  const recent = [...state.clients]
    .sort((a, b) => (state.quotes[b.id]?.updatedAt ?? '').localeCompare(state.quotes[a.id]?.updatedAt ?? ''))
    .slice(0, 5)
  return (
    <section aria-labelledby="overview-title" className="flex flex-col gap-6">
      <SectionHead id="overview-title" index={1} title={ui.nav.items.overview} lead={ui.overview.lead} />
      <div className="grid gap-6 lg:grid-cols-2">
        {MARKETS.map((market) => {
          const s = summarize(state, market)
          return (
            <article key={market} aria-labelledby={`ov-${market}`} className="glass grid gap-8 p-7 md:p-9">
              <h2 id={`ov-${market}`} className="serif text-title">
                {markets[market].name}
              </h2>
              <dl className="grid grid-cols-2 gap-6 md:grid-cols-3">
                <div className="grid gap-1">
                  <dt className="eyebrow">{ui.overview.clients}</dt>
                  <dd className="serif figure text-display">{s.clients}</dd>
                </div>
                <div className="grid gap-1">
                  <dt className="eyebrow">{ui.overview.recurring}</dt>
                  <dd><Money amount={s.recurring} market={market} className="serif text-headline" /></dd>
                </div>
                <div className="grid gap-1">
                  <dt className="eyebrow" title={ui.overview.pipelineHint}>{ui.overview.pipeline}</dt>
                  <dd><Money amount={s.pipeline} market={market} className="serif text-headline" /></dd>
                </div>
              </dl>
              <ul className="hairline flex flex-wrap gap-3 border-t pt-6">
                {QUOTE_STATUSES.map((status) => (
                  <li key={status} className="flex items-center gap-2">
                    <StatusChip status={status} />
                    <span className="figure text-ink-muted">{s.byStatus[status]}</span>
                  </li>
                ))}
              </ul>
            </article>
          )
        })}
      </div>
      <article aria-labelledby="ov-recent" className="glass glass--quiet p-3 md:p-5">
        <h2 id="ov-recent" className="eyebrow px-4 py-3">{ui.overview.recent}</h2>
        {recent.length === 0 ? (
          <p className="px-4 py-8 text-ink-muted">{ui.overview.empty}</p>
        ) : (
          <ul>
            {recent.map((client) => {
              const quote = state.quotes[client.id]
              return (
                <li key={client.id} className="hairline border-t">
                  <button type="button" onClick={() => onOpen(client.id)} className="flex w-full flex-wrap items-center gap-x-6 gap-y-1 rounded-2xl px-4 py-4 text-left hover:bg-paper/40">
                    <span className="serif min-w-[10rem] flex-1 text-title">{client.name}</span>
                    <span className="text-ink-muted">{markets[client.market].name}</span>
                    <span className="min-w-[10rem] text-ink-muted">{quote && planById.get(quote.planId)?.name}</span>
                    {quote && <StatusChip status={quote.status} />}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </article>
    </section>
  )
}
