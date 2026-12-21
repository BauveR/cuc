import { useState } from 'react'
import { contract, ui } from '@/content/es/budget'
import { SectionHead } from '../components/SectionHead'
import { AnnexDocument } from '../contract/AnnexDocument'
import { ContractSection } from '../contract/ContractSection'
import { PrintView } from '../components/PrintView'
import { extraById, localDay, planById, quoteTotals, summaryRows } from '../domain'
import type { BudgetStore } from '../state/useBudgetStore'
import { ProposalView } from '../proposal/ProposalView'
import { QuoteLines } from './QuoteLines'
import { QuotePicker } from './QuotePicker'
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
  const [annexId, setAnnexId] = useState<string | null>(null)
  const [today] = useState(() => localDay(new Date()))

  if (previewing && client && quote && plan) {
    return <ProposalView client={client} quote={quote} plan={plan} onBack={() => setPreviewing(false)} />
  }
  const annex = quote?.amendments.find((a) => a.id === annexId)
  if (annex && client && quote && plan) {
    return (
      <PrintView onBack={() => setAnnexId(null)}>
        <AnnexDocument client={client} quote={quote} plan={plan} amendment={annex} />
      </PrintView>
    )
  }
  const accepted = quote?.status === 'accepted'

  const picker = client && (
    <QuotePicker clients={state.clients} client={client} quote={quote} onPick={onPick} onPreview={() => setPreviewing(true)}
      onStatus={(status) => dispatch({ type: 'quote/set', clientId: client.id, patch: { status } })} />
  )

  return (
    <section aria-labelledby="quote-title" className="flex flex-col gap-6">
      <SectionHead id="quote-title" index={5} title={ui.nav.items.quote} lead={ui.quote.lead} aside={picker} />
      {!client || !quote || !plan ? (
        <p className="glass p-10 text-ink-muted">{ui.quote.none}</p>
      ) : (
        <>
          {accepted && <p role="note" className="glass glass--quiet px-6 py-4 text-ink-muted">{contract.locked}</p>}
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
            {/* Aceptada: el original queda de solo lectura (fieldset desactiva todos los controles). */}
            <fieldset disabled={accepted} className="grid min-w-0 gap-6 disabled:opacity-70">
              <QuotePlans
                quote={quote}
                market={client.market}
                onChange={(patch) => dispatch({ type: 'quote/set', clientId: client.id, patch })}
              />
              <QuoteLines quote={quote} market={client.market} dispatch={dispatch} />
            </fieldset>
            <QuoteSummary totals={quoteTotals(quote, plan, extraById)} market={client.market} rows={summaryRows(quote)} />
          </div>
          {accepted && (
            <ContractSection client={client} quote={quote} plan={plan} today={today} dispatch={dispatch} onAnnex={setAnnexId} />
          )}
        </>
      )}
    </section>
  )
}
