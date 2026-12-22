import type { MarketInfo } from '@/content/budget-types'

/*
 * Agrupación siempre con punto, como en la hoja de tarifas («1.308 €», «2.390 MXN»).
 * es-ES no agrupa números de 4 cifras por defecto; 'always' (ES2023) lo fuerza.
 */
const number = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
  useGrouping: 'always' as unknown as boolean,
})

/** Solo la cifra, sin moneda (para pintar la moneda aparte, más pequeña). */
export const formatAmount = (amount: number): string => number.format(amount)

export const formatMoney = (amount: number, market: MarketInfo): string =>
  `${formatAmount(amount)}\u00a0${market.currency}`

export const formatPercent = (fraction: number): string => `${number.format(Math.round(fraction * 1000) / 10)}\u00a0%`
