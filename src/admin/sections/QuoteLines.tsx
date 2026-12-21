import type { Market } from '@/content/budget-types'
import { extras, ui } from '@/content/es/budget'
import { extraById, newLine, type Quote } from '../domain'
import type { BudgetStore } from '../state/useBudgetStore'
import { QuoteLineRow } from './QuoteLineRow'

interface QuoteLinesProps {
  readonly quote: Quote
  readonly market: Market
  readonly dispatch: BudgetStore['dispatch']
}

export function QuoteLines({ quote, market, dispatch }: QuoteLinesProps) {
  const clientId = quote.clientId
  const add = (extraId: string) => {
    const extra = extraById.get(extraId)
    if (extra) dispatch({ type: 'line/add', clientId, line: newLine(extra, market) })
  }
  return (
    <div className="glass grid gap-2 p-7">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-3">
        <h2 className="eyebrow">{ui.quote.extras}</h2>
        <label className="label min-w-[16rem]">
          {ui.quote.addExtra}
          <select value="" onChange={(e) => add(e.target.value)} className="field">
            <option value="">{ui.quote.choose}</option>
            {extras.map((extra) => (
              <option key={extra.id} value={extra.id}>
                {extra.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {quote.lines.length === 0 ? (
        <p className="hairline border-t py-6 text-ink-muted">{ui.quote.noLines}</p>
      ) : (
        <ul>
          {quote.lines.map((line) => {
            const extra = extraById.get(line.extraId)
            if (!extra) return null
            return (
              <QuoteLineRow
                key={line.id}
                line={line}
                extra={extra}
                market={market}
                onChange={(patch) => dispatch({ type: 'line/update', clientId, lineId: line.id, patch })}
                onRemove={() => dispatch({ type: 'line/remove', clientId, lineId: line.id })}
              />
            )
          })}
        </ul>
      )}
    </div>
  )
}
