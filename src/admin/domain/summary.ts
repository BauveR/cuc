import type { Quote } from './types'

export type SummaryRow = 'monthly' | 'dueNow' | 'firstYear' | 'fromMonth13' | 'yearTwo'

/**
 * Importes a mostrar: sin cuota mensual si el año 1 va prepagado; año 2 si se adelanta.
 * Con el año 2 prepagado, el primer cobro va al final, como suma de lo anterior
 * (si no, «Primer cobro» encabeza siendo mayor que «Total año 1» y despista).
 */
export const summaryRows = (quote: Quote): readonly SummaryRow[] => [
  ...(quote.payment === 'upfront' ? [] : (['monthly'] as const)),
  ...(quote.prepayYearTwo ? (['firstYear', 'yearTwo', 'dueNow'] as const) : (['dueNow', 'firstYear', 'fromMonth13'] as const)),
]
