import type { Market, Plan } from '@/content/budget-types'
import { contract, markets } from '@/content/es/budget'
import { contractMonth, contractSchedule, extraById, formatMoney, withVat, type Quote } from '../domain'

interface ScheduleTableProps {
  readonly quote: Quote
  readonly plan: Plan
  readonly market: Market
  readonly today: string
}

const short = new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })

/** 24 cuotas con lo que se cobra cada mes; marca la cuota en curso. */
export function ScheduleTable({ quote, plan, market, today }: ScheduleTableProps) {
  const info = markets[market]
  const money = (n: number) => formatMoney(n, info)
  const { rows, after } = contractSchedule(quote, plan, extraById)
  const current = today >= quote.startDate ? contractMonth(quote.startDate, today) : 0
  const c = contract.scheduleCols
  return (
    <div className="glass overflow-x-auto p-3 md:p-5">
      <table className="w-full min-w-[30rem] border-separate border-spacing-0 text-left">
        <caption className="eyebrow px-3 py-3 text-left">{contract.schedule}</caption>
        <thead>
          <tr className="eyebrow">
            {[c.n, c.date, c.base, c.total].map((h, i) => (
              <th key={h} scope="col" className={`px-3 py-2 font-normal ${i > 1 ? 'text-right' : ''}`}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="figure">
          {rows.map((r) => (
            <tr key={r.n} aria-current={r.n === current ? 'date' : undefined} className={r.n === current ? 'bg-paper/60' : undefined}>
              <th scope="row" className="hairline border-t px-3 py-2 font-normal">{r.n}</th>
              <td className="hairline border-t px-3 py-2">{short.format(new Date(`${r.date}T12:00:00`))}</td>
              <td className="hairline border-t px-3 py-2 text-right">
                {money(r.amount)}
                {r.fromAmendments > 0 && <span className="block text-caption text-ink-muted">+{money(r.fromAmendments)}</span>}
              </td>
              <td className="hairline border-t px-3 py-2 text-right">{money(withVat(r.amount, info.vat))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="hairline mt-2 flex justify-between border-t px-3 pt-4">
        <span className="text-ink-muted">{contract.after}</span>
        <span className="figure">{money(after)} · {money(withVat(after, info.vat))}</span>
      </p>
    </div>
  )
}
