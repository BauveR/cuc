import type { Market } from '@/content/budget-types'
import { markets } from '@/content/es/budget'
import { formatAmount } from '../domain'

interface AmountProps {
  readonly amount: number
  readonly market: Market
  readonly className?: string
}

/**
 * Importe con la moneda a media altura: la cifra manda y «MXN» no empuja el ancho.
 * El texto sigue siendo «43.620,64 MXN» para lectores de pantalla, copiar y buscar.
 */
export function Amount({ amount, market, className = '' }: AmountProps) {
  return (
    <span className={`figure money ${className}`}>
      {formatAmount(amount)}
      <span className="money-unit">{'\u00a0'}{markets[market].currency}</span>
    </span>
  )
}
