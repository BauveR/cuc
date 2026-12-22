import { prepay, ui } from '@/content/es/budget'
import type { Quote, SummaryRow } from '../domain'

/** Etiqueta de cada importe del resumen (editor y documento usan la misma). */
export const summaryLabel = (row: SummaryRow, quote: Pick<Quote, 'prepayYearTwo'>): string => {
  if (row === 'yearTwo') return prepay.rows.yearTwo
  if (row === 'dueNow' && quote.prepayYearTwo) return prepay.rows.dueNowWithYearTwo
  return ui.quote.summary[row]
}
