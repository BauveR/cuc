import type { Market } from '@/content/budget-types'
import { contract } from '@/content/es/budget'
import { addDays, amendmentCharges, extraById, formatDate, inGuarantee, planAmendment, type Amendment, type Quote } from '../domain'
import { ChargesList } from './ChargesList'

interface AmendmentListProps {
  readonly quote: Quote
  readonly market: Market
  readonly today: string
  readonly onCancel: (id: string) => void
  readonly onRemove: (id: string) => void
  readonly onAnnex: (id: string) => void
}

const day = (d: string) => formatDate(new Date(`${d}T12:00:00`))
const fill = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? '')

const statusOf = (a: Amendment, voided: boolean, today: string): string => {
  if (voided) return contract.status.void
  if (a.cancelledAt) return fill(contract.status.cancelled, { date: day(a.cancelledAt) })
  if (inGuarantee(a, today)) {
    const until = addDays(new Date(`${a.date}T12:00:00`), contract.rules.guaranteeDays)
    return fill(contract.status.guarantee, { date: formatDate(until) })
  }
  return contract.status.active
}

export function AmendmentList({ quote, market, today, onCancel, onRemove, onAnnex }: AmendmentListProps) {
  if (quote.amendments.length === 0) return <p className="px-2 text-ink-muted">{contract.empty}</p>
  return (
    <ol className="grid gap-4">
      {quote.amendments.map((a) => {
        const plan = planAmendment(quote, a, extraById)
        return (
          <li key={a.id} className="glass glass--quiet grid gap-4 p-6 md:grid-cols-[1fr_1.2fr]">
            <div className="grid content-start gap-2">
              <p className="serif text-title">{day(a.date)}</p>
              <p className="text-caption text-ink-muted">{fill(contract.annexDoc.monthOf, { k: String(plan.k) })}</p>
              <span className="chip w-fit">{statusOf(a, plan.void, today)}</span>
              <ul className="grid gap-1 pt-2">
                {a.lines.map((l) => <li key={l.id}>{l.qty} × {extraById.get(l.extraId)?.name}</li>)}
              </ul>
              <div className="flex flex-wrap gap-4 pt-2">
                <button type="button" className="btn btn--ghost" onClick={() => onAnnex(a.id)}>{contract.annex}</button>
                {!a.cancelledAt && <button type="button" className="btn btn--link" onClick={() => onCancel(a.id)}>{contract.cancel}</button>}
                <button type="button" className="btn btn--link" onClick={() => onRemove(a.id)}>{contract.remove}</button>
              </div>
            </div>
            <ChargesList plan={plan} charges={amendmentCharges(quote, plan)} market={market} />
          </li>
        )
      })}
    </ol>
  )
}
