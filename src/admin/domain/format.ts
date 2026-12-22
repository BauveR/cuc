import type { MarketInfo } from '@/content/budget-types'

/*
 * Agrupación siempre con punto, como en la hoja de tarifas («1.308 €», «2.390 MXN»).
 * es-ES no agrupa números de 4 cifras por defecto; 'always' (ES2023) lo fuerza.
 */
const grouped = (digits: number) =>
  new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits === 0 ? 2 : digits,
    useGrouping: 'always' as unknown as boolean,
  })
const number = grouped(0)
const cents = grouped(2)

/**
 * Solo la cifra, sin moneda (para pintar la moneda aparte, más pequeña).
 * Dinero: sin decimales si es exacto («1.308»), si no siempre dos («1.148,40», nunca «1.148,4»).
 */
export const formatAmount = (amount: number): string => {
  const rounded = Math.round(amount * 100) / 100
  return Number.isInteger(rounded) ? number.format(rounded) : cents.format(rounded)
}

export const formatMoney = (amount: number, market: MarketInfo): string =>
  `${formatAmount(amount)}\u00a0${market.currency}`

export const formatPercent = (fraction: number): string => `${number.format(Math.round(fraction * 1000) / 10)}\u00a0%`
