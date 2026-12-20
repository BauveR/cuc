import type { Market } from '@/content/budget-types'
import { markets, proposal, ui } from '@/content/es/budget'
import { formatMoney, vatOf, withVat, type QuoteTotals } from '../domain'

const ROWS = ['monthly', 'dueNow', 'firstYear', 'fromMonth13'] as const

/** Los cuatro importes clave con base, IVA y total; el año 1, destacado. */
export function ProposalTotals({ totals, market }: { readonly totals: QuoteTotals; readonly market: Market }) {
  const info = markets[market]
  const money = (n: number) => formatMoney(n, info)
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-ink/10 md:grid-cols-4 print:grid-cols-4">
      {ROWS.map((row) => (
        <div key={row} className={`grid content-start gap-1 p-5 ${row === 'firstYear' ? 'bg-surface' : 'bg-paper'}`}>
          <dt className="text-caption text-ink-muted">{ui.quote.summary[row]}</dt>
          <dd className="grid gap-1">
            <span className="serif figure text-title">{money(withVat(totals[row], info.vat))}</span>
            <span className="figure text-caption text-ink-muted">
              {proposal.base} {money(totals[row])} · {ui.vat} {money(vatOf(totals[row], info.vat))}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  )
}
