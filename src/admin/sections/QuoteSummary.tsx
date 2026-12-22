import type { Market } from '@/content/budget-types'
import { markets, prepay, ui } from '@/content/es/budget'
import { Amount } from '../components/Amount'
import { formatMoney, vatOf, withVat, type QuoteTotals, type SummaryRow } from '../domain'

const label = (row: SummaryRow): string => (row === 'yearTwo' ? prepay.rows.yearTwo : ui.quote.summary[row])

/** Totales de la propuesta: base, IVA y total, por concepto. */
export function QuoteSummary({ totals, market, rows }: { readonly totals: QuoteTotals; readonly market: Market; readonly rows: readonly SummaryRow[] }) {
  const info = markets[market]
  const money = (n: number) => formatMoney(n, info)
  return (
    <aside aria-labelledby="summary-title" className="summary glass grid min-w-0 content-start gap-6 p-7 lg:sticky lg:top-8">
      <h2 id="summary-title" className="eyebrow">
        {ui.quote.summary.title}
      </h2>
      <dl className="grid gap-5">
        {rows.map((row, i) => (
          <div key={row} className={i === 0 ? 'grid gap-1' : 'hairline grid gap-1 border-t pt-5'}>
            <dt className="text-ink-muted">{label(row)}</dt>
            <dd className="grid gap-0.5">
              <Amount amount={withVat(totals[row], info.vat)} market={market}
                className={`serif ${row === 'firstYear' ? 'summary-lead' : 'summary-figure'}`} />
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
