import type { Market } from '@/content/budget-types'
import { markets, ui } from '@/content/es/budget'
import { Amount } from '../components/Amount'
import { summaryLabel } from '../components/summaryLabel'
import { formatMoney, vatOf, withVat, summaryRows, type Quote, type QuoteTotals } from '../domain'

/** Totales de la propuesta: base, IVA y total, por concepto. */
export function QuoteSummary({ totals, market, quote }: { readonly totals: QuoteTotals; readonly market: Market; readonly quote: Quote }) {
  const info = markets[market]
  const money = (n: number) => formatMoney(n, info)
  return (
    <aside aria-labelledby="summary-title" className="summary glass grid min-w-0 content-start gap-6 p-7 lg:sticky lg:top-8">
      <h2 id="summary-title" className="eyebrow">
        {ui.quote.summary.title}
      </h2>
      <dl className="grid gap-5">
        {summaryRows(quote).map((row, i) => (
          <div key={row} className={i === 0 ? 'grid gap-1' : 'hairline grid gap-1 border-t pt-5'}>
            <dt className="text-ink-muted">{summaryLabel(row, quote)}</dt>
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
