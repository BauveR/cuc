import type { Extra, Market } from '@/content/budget-types'
import { ui } from '@/content/es/budget'
import { rangeStatus, type QuoteLine } from '../domain'
import { RangeBar } from './RangeBar'

interface QuoteLineRowProps {
  readonly line: QuoteLine
  readonly extra: Extra
  readonly market: Market
  readonly onChange: (patch: Partial<Pick<QuoteLine, 'qty' | 'price' | 'recurring'>>) => void
  readonly onRemove: () => void
}

/** Un número no válido (campo vacío) cuenta como 0; nunca negativo. */
const toAmount = (value: string): number => Math.max(0, Number(value) || 0)

export function QuoteLineRow({ line, extra, market, onChange, onRemove }: QuoteLineRowProps) {
  const range = extra.prices[market]
  const status = rangeStatus(line.price, range)
  const recurring = extra.recurring?.[market]
  return (
    <li className="hairline grid gap-4 border-t py-5 md:grid-cols-[1fr_6rem_9rem_auto] md:items-start">
      <div className="grid gap-2">
        <span className="font-medium">{extra.name}</span>
        <RangeBar range={range} market={market} />
        {status !== 'within' && <span className="chip chip--warn w-fit">{ui.quote[status]}</span>}
      </div>
      <label className="label">
        {ui.quote.qty}
        <input
          type="number"
          min={1}
          step={1}
          value={line.qty}
          onChange={(e) => onChange({ qty: Math.max(1, Math.round(toAmount(e.target.value))) })}
          className="field figure"
        />
      </label>
      <div className="grid gap-3">
        <label className="label">
          {ui.quote.price}
          <input
            type="number"
            min={0}
            step="any"
            value={line.price}
            onChange={(e) => onChange({ price: toAmount(e.target.value) })}
            className="field figure"
          />
        </label>
        {recurring && (
          <label className="label">
            {ui.quote.recurring}
            <input
              type="number"
              min={0}
              step="any"
              value={line.recurring}
              onChange={(e) => onChange({ recurring: toAmount(e.target.value) })}
              className="field figure"
            />
          </label>
        )}
      </div>
      <button type="button" className="btn btn--link md:mt-6" onClick={onRemove}>
        {ui.quote.remove}
        <span className="sr-only">: {extra.name}</span>
      </button>
    </li>
  )
}
