import type { Market, PriceRange } from '@/content/budget-types'
import { markets } from '@/content/es/budget'
import { formatMoney } from '../domain'

/** Mínimo — sugerido — máximo, con el sugerido situado en su proporción real. */
export function RangeBar({ range, market }: { readonly range: PriceRange; readonly market: Market }) {
  const info = markets[market]
  const span = range.max - range.min
  const at = span > 0 ? ((range.suggested - range.min) / span) * 100 : 50
  return (
    <div className="grid gap-2">
      <div className="range-track" aria-hidden="true">
        <span className="range-dot" style={{ left: `${at}%` }} />
      </div>
      <div className="figure flex justify-between gap-3 text-caption text-ink-muted">
        <span>{formatMoney(range.min, info)}</span>
        <span>{formatMoney(range.max, info)}</span>
      </div>
    </div>
  )
}
