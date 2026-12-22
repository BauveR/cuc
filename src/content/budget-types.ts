/** Tipos del administrador de presupuestos (datos en src/content/es/budget). */
export type Market = 'es' | 'mx'
export type PaymentMode = 'monthly' | 'upfront'
export type ExtraBilling = 'once' | 'monthly' | 'hourly' | 'custom'
export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'lost'

export const MARKETS: readonly Market[] = ['es', 'mx']

/** Cómo llegó el cliente. */
export const LEAD_SOURCES = ['web', 'referral', 'social', 'ads', 'event', 'direct', 'other'] as const
export type LeadSource = (typeof LEAD_SOURCES)[number]
export const QUOTE_STATUSES: readonly QuoteStatus[] = ['draft', 'sent', 'accepted', 'lost']

export interface MarketInfo {
  readonly id: Market
  readonly name: string
  /** Símbolo que se escribe tras el importe: «109 €», «2.390 MXN». */
  readonly currency: string
  /** IVA como fracción (0.21 = 21 %). */
  readonly vat: number
  readonly billing: string
  readonly invoice: string
  readonly incomeTax: string
  readonly collection: string
}

/** Paquete de implantación cerrada: 12 cuotas o pago único, mantenimiento desde el mes 13. */
export interface Plan {
  readonly id: string
  readonly market: Market
  readonly name: string
  readonly summary: string
  readonly monthly: number
  readonly upfront: number
  readonly maintenance: number
  readonly includes: readonly string[]
  /** Combos: qué incluye cada paquete que lo forma (se muestra por grupos). */
  readonly bundle?: readonly PlanPart[]
}

export interface PlanPart {
  readonly name: string
  readonly includes: readonly string[]
}

/** Precios sin IVA. `suggested` es la tarifa cerrada; min/max, el margen de negociación. */
export interface PriceRange {
  readonly min: number
  readonly suggested: number
  readonly max: number
}

export interface Extra {
  readonly id: string
  readonly name: string
  readonly billing: ExtraBilling
  readonly note?: string
  readonly prices: Readonly<Record<Market, PriceRange>>
  /** Cuota mensual que acompaña a una implantación (p. ej. agente adicional). */
  readonly recurring?: Readonly<Record<Market, PriceRange>>
}
