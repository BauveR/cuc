import { useState } from 'react'
import { QUOTE_STATUSES, type QuoteStatus } from '@/content/budget-types'
import { proposal, ui } from '@/content/es/budget'
import { SectionHead } from '../components/SectionHead'
import { extraById, planById, quoteTotals, summaryRows } from '../domain'
import type { BudgetStore } from '../state/useBudgetStore'
import { ProposalView } from '../proposal/ProposalView'
import { QuoteLines } from './QuoteLines'
import { QuotePlans } from './QuotePlans'
import { QuoteSummary } from './QuoteSummary'

interface QuoteSectionProps extends BudgetStore {
  readonly clientId: string | null
  readonly onPick: (clientId: string) => void
}

export function QuoteSection({ state, dispatch, clientId, onPick }: QuoteSectionProps) {
  const client = state.clients.find((c) => c.id === clientId) ?? state.clients[0]
  const quote = client && state.quotes[client.id]
  const plan = quote && planById.get(quote.planId)
  const [previewing, setPreviewing] = useState(false)

  if (previewing && client && quote && plan) {
    return <ProposalView client={client} quote={quote} plan={plan} onBack={() => setPreviewing(false)} />
  }

  const picker = client && (
    <div className="flex flex-wrap items-end gap-4">
      <label className="label min-w-[14rem]">
        {ui.quote.client}
        <select value={client.id} onChange={(e) => onPick(e.target.value)} className="field">
          {state.clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      {quote && (
        <label className="label">
          {ui.quote.status}
          <select
            value={quote.status}
            onChange={(e) => dispatch({ type: 'quote/set', clientId: client.id, patch: { status: e.target.value as QuoteStatus } })}
            className="field"
          >
            {QUOTE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {ui.quote.statuses[s]}
              </option>
            ))}
          </select>
        </label>
      )}
      {quote && (
        <button type="button" className="btn" onClick={() => setPreviewing(true)}>
          {proposal.open}
        </button>
      )}
    </div>
  )

  return (
    <section aria-labelledby="quote-title" className="flex flex-col gap-6">
      <SectionHead id="quote-title" index={5} title={ui.nav.items.quote} lead={ui.quote.lead} aside={picker} />
      {!client || !quote || !plan ? (
        <p className="glass p-10 text-ink-muted">{ui.quote.none}</p>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="grid gap-6">
            <QuotePlans
              quote={quote}
              market={client.market}
              onChange={(patch) => dispatch({ type: 'quote/set', clientId: client.id, patch })}
            />
            <QuoteLines quote={quote} market={client.market} dispatch={dispatch} />
          </div>
          <QuoteSummary totals={quoteTotals(quote, plan, extraById)} market={client.market} rows={summaryRows(quote)} />
        </div>
      )}
    </section>
  )
}
