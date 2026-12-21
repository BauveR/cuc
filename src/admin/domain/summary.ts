import type { Quote } from './types'

export type SummaryRow = 'monthly' | 'dueNow' | 'firstYear' | 'fromMonth13' | 'yearTwo'

/** Importes a mostrar: sin cuota mensual si el año 1 va prepagado; año 2 si se adelanta. */
export const summaryRows = (quote: Quote): readonly SummaryRow[] => [
  ...(quote.payment === 'upfront' ? [] : (['monthly'] as const)),
  'dueNow',
  'firstYear',
  quote.prepayYearTwo ? 'yearTwo' : 'fromMonth13',
]
