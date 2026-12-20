import type { Market } from '@/content/budget-types'
import { markets, ui } from '@/content/es/budget'
import { formatMoney, vatOf, withVat, type QuoteTotals } from '../domain'

const ROWS = ['monthly', 'dueNow', 'firstYear', 'fromMonth13'] as const

/** Totales de la propuesta: base, IVA y total, por concepto. */
export function QuoteSummary({ totals, market }: { readonly totals: QuoteTotals; readonly market: Market }) {
  const info = markets[market]
  const money = (n: number) => formatMoney(n, info)
  return (
    <aside aria-labelledby="summary-title" className="glass grid content-start gap-6 p-7 lg:sticky lg:top-8">
      <h2 id="summary-title" className="eyebrow">
        {ui.quote.summary.title}
      </h2>
      <dl className="grid gap-5">
        {ROWS.map((row, i) => (
          <div key={row} className={i === 0 ? 'grid gap-1' : 'hairline grid gap-1 border-t pt-5'}>
            <dt className="text-ink-muted">{ui.quote.summary[row]}</dt>
            <dd className="grid gap-0.5">
              <span className={`serif figure ${row === 'firstYear' ? 'text-display' : 'text-headline'}`}>
                {money(withVat(totals[row], info.vat))}
              </span>
              <span className="figure text-caption text-ink-muted">
                {money(totals[row])} + {ui.vat} {money(vatOf(totals[row], info.vat))}
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-caption text-ink-muted">{ui.quote.infra}</p>
    </aside>
  )
}
