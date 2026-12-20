import type { Extra, Market, Plan, PriceRange } from '@/content/budget-types'
import { extras, plans } from '@/content/es/budget'
import type { QuoteLine } from './types'

export const extraById: ReadonlyMap<string, Extra> = new Map(extras.map((e) => [e.id, e]))
export const planById: ReadonlyMap<string, Plan> = new Map(plans.map((p) => [p.id, p]))

export const plansFor = (market: Market): readonly Plan[] => plans.filter((p) => p.market === market)

/** Primer escalón de la escalera de cada mercado. */
export const defaultPlanId = (market: Market): string => plansFor(market)[0]?.id ?? ''

export const newId = (): string =>
  globalThis.crypto?.randomUUID?.() ?? `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`

/** Línea nueva con los precios sugeridos del mercado. */
export const newLine = (extra: Extra, market: Market): QuoteLine => ({
  id: newId(),
  extraId: extra.id,
  qty: 1,
  price: extra.prices[market].suggested,
  recurring: extra.recurring?.[market].suggested ?? 0,
})

export type RangeStatus = 'below' | 'within' | 'above'

export const rangeStatus = (price: number, range: PriceRange): RangeStatus =>
  price < range.min ? 'below' : price > range.max ? 'above' : 'within'
