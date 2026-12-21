import { MARKETS, type Market } from '@/content/budget-types'
import { markets, ui } from '@/content/es/budget'

interface MarketSwitchProps {
  readonly value: Market
  readonly onChange: (market: Market) => void
}

export function MarketSwitch({ value, onChange }: MarketSwitchProps) {
  return (
    <div role="radiogroup" aria-label={ui.market.label} className="segmented">
      {MARKETS.map((id) => (
        <button key={id} type="button" role="radio" aria-checked={value === id} onClick={() => onChange(id)}>
          {markets[id].name} · {markets[id].currency}
        </button>
      ))}
    </div>
  )
}
