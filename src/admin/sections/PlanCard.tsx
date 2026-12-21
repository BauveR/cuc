import type { Plan } from '@/content/budget-types'
import { ui } from '@/content/es/budget'
import { Money } from '../components/Money'

/** Ficha de un paquete: cuota grande, pago único, mantenimiento y alcance. */
export function PlanCard({ plan }: { readonly plan: Plan }) {
  return (
    <article className="glass flex flex-col gap-8 p-7 md:p-9">
      <header className="grid gap-2">
        <h2 className="serif text-title">{plan.name}</h2>
        <p className="text-ink-muted">{plan.summary}</p>
      </header>
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <Money amount={plan.monthly} market={plan.market} className="serif text-display" />
        <span className="whitespace-nowrap text-ink-muted">
          {ui.perMonth} · {ui.plans.installments}
        </span>
      </p>
      <dl className="hairline grid grid-cols-2 gap-6 border-t pt-6">
        <div className="grid gap-1">
          <dt className="eyebrow">{ui.plans.upfront}</dt>
          <dd>
            <Money amount={plan.upfront} market={plan.market} vat />
          </dd>
        </div>
        <div className="grid gap-1">
          <dt className="eyebrow">{ui.plans.maintenance}</dt>
          <dd>
            <Money amount={plan.maintenance} market={plan.market} vat />
          </dd>
        </div>
      </dl>
      <div className="grid gap-3">
        <h3 className="eyebrow">{ui.plans.includes}</h3>
        <ul className="grid gap-2">
          {plan.includes.map((item) => (
            <li key={item} className="hairline border-b pb-2 last:border-0">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
