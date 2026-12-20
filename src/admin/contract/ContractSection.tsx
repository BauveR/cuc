import type { Plan } from '@/content/budget-types'
import { contract } from '@/content/es/budget'
import { contractMonth, type Client, type Quote } from '../domain'
import type { BudgetStore } from '../state/useBudgetStore'
import { AmendmentComposer } from './AmendmentComposer'
import { AmendmentList } from './AmendmentList'
import { ScheduleTable } from './ScheduleTable'

interface ContractSectionProps {
  readonly client: Client
  readonly quote: Quote
  readonly plan: Plan
  readonly today: string
  readonly dispatch: BudgetStore['dispatch']
  readonly onAnnex: (amendmentId: string) => void
}

/** Contrato aceptado: fecha de inicio, mes en curso, ampliaciones y calendario. */
export function ContractSection({ client, quote, plan, today, dispatch, onAnnex }: ContractSectionProps) {
  const clientId = client.id
  const month = quote.startDate && today >= quote.startDate ? contractMonth(quote.startDate, today) : 0
  return (
    <section aria-labelledby="contract-title" className="grid gap-6">
      <div className="glass flex flex-wrap items-end justify-between gap-6 p-7">
        <div className="grid gap-1">
          <h2 id="contract-title" className="serif text-title">{contract.title}</h2>
          <p className="text-caption text-ink-muted">{contract.startHint}</p>
        </div>
        <label className="label">
          {contract.start}
          <input
            type="date" value={quote.startDate} className="field figure"
            onChange={(e) => dispatch({ type: 'quote/set', clientId, patch: { startDate: e.target.value } })}
          />
        </label>
        {month > 0 && (
          <p className="grid gap-1">
            <span className="eyebrow">{contract.month}</span>
            <span className="serif figure text-headline">
              {month > contract.rules.year ? contract.maintenancePhase : `${month} ${contract.of} ${contract.rules.year}`}
            </span>
          </p>
        )}
      </div>
      {!quote.startDate ? (
        <p className="glass glass--quiet p-6 text-ink-muted">{contract.needsStart}</p>
      ) : (
        <>
          <h2 className="eyebrow px-2">{contract.amendments}</h2>
          <AmendmentList
            quote={quote} market={client.market} today={today} onAnnex={onAnnex}
            onCancel={(id) => dispatch({ type: 'amendment/cancel', clientId, id, day: today })}
            onRemove={(id) => dispatch({ type: 'amendment/remove', clientId, id })}
          />
          <AmendmentComposer quote={quote} market={client.market} onAdd={(amendment) => dispatch({ type: 'amendment/add', clientId, amendment })} />
          <ScheduleTable quote={quote} plan={plan} market={client.market} today={today} />
        </>
      )}
    </section>
  )
}
