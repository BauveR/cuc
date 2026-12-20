import type { QuoteStatus } from '@/content/budget-types'
import { ui } from '@/content/es/budget'

export function StatusChip({ status }: { readonly status: QuoteStatus }) {
  return <span className={`chip chip--${status}`}>{ui.quote.statuses[status]}</span>
}
