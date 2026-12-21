import { useState } from 'react'
import type { Market } from '@/content/budget-types'
import { contract, extras, ui } from '@/content/es/budget'
import { amendmentCharges, extraById, localDay, newId, newLine, planAmendment, type Amendment, type Quote, type QuoteLine } from '../domain'
import { QuoteLineRow } from '../sections/QuoteLineRow'
import { ChargesList } from './ChargesList'

interface AmendmentComposerProps {
  readonly quote: Quote
  readonly market: Market
  readonly onAdd: (amendment: Amendment) => void
}

/** Borrador de ampliación: fecha, mejoras y vista previa de cobros antes de registrarla. */
export function AmendmentComposer({ quote, market, onAdd }: AmendmentComposerProps) {
  const [date, setDate] = useState(() => localDay(new Date()))
  const [lines, setLines] = useState<readonly QuoteLine[]>([])
  const [spreadOnce, setSpreadOnce] = useState(false)
  const draft: Amendment = { id: 'draft', date: date < quote.startDate ? quote.startDate : date, lines, spreadOnce, cancelledAt: '' }
  const plan = planAmendment(quote, draft, extraById)

  const add = (extraId: string) => {
    const extra = extraById.get(extraId)
    if (extra) setLines((l) => [...l, newLine(extra, market)])
  }
  const register = () => {
    onAdd({ ...draft, id: newId(), spreadOnce: spreadOnce && plan.spreadEligible })
    setLines([])
    setSpreadOnce(false)
  }

  return (
    <div className="glass grid gap-5 p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h3 className="eyebrow">{contract.composer}</h3>
        <div className="flex flex-wrap gap-4">
          <label className="label">
            {contract.date}
            <input type="date" value={date} min={quote.startDate} onChange={(e) => setDate(e.target.value || localDay(new Date()))} className="field figure" />
          </label>
          <label className="label min-w-[16rem]">
            {ui.quote.addExtra}
            <select value="" onChange={(e) => add(e.target.value)} className="field">
              <option value="">{ui.quote.choose}</option>
              {extras.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </label>
        </div>
      </div>
      {lines.length > 0 && (
        <>
          <ul>
            {lines.map((line) => {
              const extra = extraById.get(line.extraId)
              return extra && (
                <QuoteLineRow
                  key={line.id} line={line} extra={extra} market={market}
                  onChange={(patch) => setLines((ls) => ls.map((l) => (l.id === line.id ? { ...l, ...patch } : l)))}
                  onRemove={() => setLines((ls) => ls.filter((l) => l.id !== line.id))}
                />
              )
            })}
          </ul>
          <label className="flex items-start gap-3">
            <input type="checkbox" checked={spreadOnce && plan.spreadEligible} disabled={!plan.spreadEligible} onChange={(e) => setSpreadOnce(e.target.checked)} className="mt-1 accent-ink" />
            <span>
              {contract.spread}
              {!plan.spreadEligible && <span className="block text-caption text-ink-muted">{contract.spreadUnavailable}</span>}
            </span>
          </label>
          <ChargesList plan={plan} charges={amendmentCharges(quote, plan)} market={market} />
          <button type="button" className="btn justify-self-end" onClick={register}>{contract.register}</button>
        </>
      )}
    </div>
  )
}
