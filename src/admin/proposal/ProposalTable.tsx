import type { Market } from '@/content/budget-types'
import { markets, proposal } from '@/content/es/budget'
import { formatMoney, formatPercent, type ProposalRow } from '../domain'

/** Conceptos de la propuesta; los mensuales se marcan para no confundirlos con pagos únicos. */
interface ProposalTableProps {
  readonly rows: readonly ProposalRow[]
  readonly market: Market
  /** Descuento por pago adelantado, para etiquetar las filas prepagadas. */
  readonly discount: number
}

export function ProposalTable({ rows, market, discount }: ProposalTableProps) {
  const off = discount > 0 ? ` · −${formatPercent(discount)}` : ''
  const money = (n: number) => formatMoney(n, markets[market])
  const t = proposal.table
  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="eyebrow">
          <th scope="col" className="pb-3 font-normal">{t.concept}</th>
          <th scope="col" className="pb-3 text-right font-normal">{t.qty}</th>
          <th scope="col" className="pb-3 text-right font-normal">{t.unit}</th>
          <th scope="col" className="pb-3 text-right font-normal">{t.amount}</th>
        </tr>
      </thead>
      <tbody className="figure">
        {rows.map((row) => (
          <tr key={row.id} className="proposal-row align-baseline">
            <th scope="row" className="py-3 pr-4 font-medium">
              {row.concept}
              <span className="block text-caption font-normal text-ink-muted">{proposal.kinds[row.kind]}
                {row.kind === 'prepaid' || row.kind === 'yearTwo' ? off : ''}
              </span>
            </th>
            <td className="py-3 text-right">{row.qty}</td>
            <td className="py-3 text-right">
              {money(row.unit)}
              {row.kind === 'monthly' && <span className="text-ink-muted">/mes</span>}
            </td>
            <td className="py-3 text-right">
              {money(row.amount)}
              {row.kind === 'monthly' && <span className="text-ink-muted">/mes</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
