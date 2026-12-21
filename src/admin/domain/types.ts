import type { LeadSource, Market, PaymentMode, QuoteStatus } from '@/content/budget-types'

export interface Client {
  readonly id: string
  readonly name: string
  readonly company: string
  readonly email: string
  readonly market: Market
  /** Ciudad o lugar de procedencia, tal como se escribió. */
  readonly city: string
  readonly source: LeadSource
  /** Link o código de campaña por el que llegó (URL, utm_campaign…); '' si no hay. */
  readonly campaign: string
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

/** Mejoras añadidas a un contrato ya aceptado, con su propia fecha. */
export interface Amendment {
  readonly id: string
  /** Día local AAAA-MM-DD en que se activa. */
  readonly date: string
  readonly lines: readonly QuoteLine[]
  /** Repartir los pagos únicos entre las cuotas restantes (si es posible). */
  readonly spreadOnce: boolean
  /** Día de cancelación, '' si sigue activa. */
  readonly cancelledAt: string
}

/** Una propuesta por cliente, indexada por su id. */
export interface Quote {
  readonly clientId: string
  readonly planId: string
  readonly payment: PaymentMode
  readonly status: QuoteStatus
  /** Descuento (fracción) sobre lo prepagado aparte del paquete: mejoras mensuales y año 2. */
  readonly prepayDiscount: number
  /** Si se cobra por adelantado el año 2 (mantenimiento y mejoras mensuales, meses 13–24). */
  readonly prepayYearTwo: boolean
  readonly lines: readonly QuoteLine[]
  /** Día local AAAA-MM-DD de la cuota 1; '' hasta que se acepta. */
  readonly startDate: string
  readonly amendments: readonly Amendment[]
  readonly updatedAt: string
}

export interface BudgetState {
  readonly clients: readonly Client[]
  readonly quotes: Readonly<Record<string, Quote>>
}
