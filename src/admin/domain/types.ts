import type { Market, PaymentMode, QuoteStatus } from '@/content/budget-types'

export interface Client {
  readonly id: string
  readonly name: string
  readonly company: string
  readonly email: string
  readonly market: Market
  readonly createdAt: string
}

/** Mejora añadida a una propuesta; precios sin IVA, editables dentro (o fuera) del rango. */
export interface QuoteLine {
  readonly id: string
  readonly extraId: string
  readonly qty: number
  readonly price: number
  /** Cuota mensual asociada (0 si la mejora no la tiene). */
  readonly recurring: number
}

/** Una propuesta por cliente, indexada por su id. */
export interface Quote {
  readonly clientId: string
  readonly planId: string
  readonly payment: PaymentMode
  readonly status: QuoteStatus
  readonly lines: readonly QuoteLine[]
  readonly updatedAt: string
}

export interface BudgetState {
  readonly clients: readonly Client[]
  readonly quotes: Readonly<Record<string, Quote>>
}
