import type { Market } from '@/content/budget-types'
import { markets, prepay, proposal, ui } from '@/content/es/budget'
import { Amount } from '../components/Amount'
import { formatMoney, vatOf, withVat, type QuoteTotals, type SummaryRow } from '../domain'

const label = (row: SummaryRow): string => (row === 'yearTwo' ? prepay.rows.yearTwo : ui.quote.summary[row])

/** Los cuatro importes clave con base, IVA y total; el año 1, destacado. */
export function ProposalTotals({ totals, market, rows }: { readonly totals: QuoteTotals; readonly market: Market; readonly rows: readonly SummaryRow[] }) {
  const info = markets[market]
  const money = (n: number) => formatMoney(n, info)
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-px overflow-hidden rounded-2xl bg-ink/10">
      {rows.map((row) => (
        <div key={row} className={`grid content-start gap-1 p-5 ${row === 'firstYear' ? 'bg-surface' : 'bg-paper'}`}>
          <dt className="text-caption text-ink-muted">{label(row)}</dt>
          <dd className="grid gap-1">
            <Amount amount={withVat(totals[row], info.vat)} market={market} className="serif text-title" />
            <span className="figure text-caption text-ink-muted">
              {proposal.base} {money(totals[row])} · {ui.vat} {money(vatOf(totals[row], info.vat))}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  )
}
