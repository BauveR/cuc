import type { Market } from '@/content/budget-types'
import { markets, ui } from '@/content/es/budget'
import { formatMoney, withVat } from '../domain'
import { Amount } from './Amount'

interface MoneyProps {
  readonly amount: number
  readonly market: Market
  /** Muestra debajo el importe con IVA. */
  readonly vat?: boolean
  readonly className?: string
}

export function Money({ amount, market, vat = false, className }: MoneyProps) {
  const info = markets[market]
  return (
    <span className={className}>
      <Amount amount={amount} market={market} />
      {vat && (
        <span className="figure block text-caption text-ink-muted">
          {formatMoney(withVat(amount, info.vat), info)} {ui.withVat}
        </span>
      )}
    </span>
  )
}
