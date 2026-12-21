import type { Market } from '@/content/budget-types'
import { markets, notes, terms, ui } from '@/content/es/budget'
import { SectionHead } from '../components/SectionHead'
import { formatPercent, plansFor } from '../domain'
import { PlanCard } from './PlanCard'

const TAX_ROWS = ['billing', 'invoice', 'incomeTax', 'collection'] as const

export function PlansSection({ market }: { readonly market: Market }) {
  const info = markets[market]
  return (
    <section aria-labelledby="plans-title" className="flex flex-col gap-6">
      <SectionHead id="plans-title" index={2} title={ui.nav.items.plans} lead={ui.plans.lead} />
      <div className="grid gap-6 lg:grid-cols-[repeat(auto-fill,minmax(22rem,1fr))]">
        {plansFor(market).map((plan) => (
          <PlanCard key={plan.id} plan={plan} />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <article className="glass glass--quiet grid content-start gap-4 p-7">
          <h2 className="eyebrow">{ui.plans.terms}</h2>
          <ol className="grid gap-3">
            {terms.map((term, i) => (
              <li key={term} className="grid grid-cols-[2rem_1fr]">
                <span className="figure text-ink-muted">{i + 1}</span>
                {term}
              </li>
            ))}
          </ol>
        </article>
        <article className="glass glass--quiet grid content-start gap-4 p-7">
          <h2 className="eyebrow">
            {ui.plans.tax} · {info.name}
          </h2>
          <dl className="grid gap-3">
            <div className="hairline flex justify-between gap-4 border-b pb-2">
              <dt className="text-ink-muted">{ui.vat}</dt>
              <dd className="figure">{formatPercent(info.vat)}</dd>
            </div>
            {TAX_ROWS.map((row) => (
              <div key={row} className="hairline flex justify-between gap-4 border-b pb-2 last:border-0">
                <dt className="text-ink-muted">{ui.plans.taxRows[row]}</dt>
                <dd className="text-right">{info[row]}</dd>
              </div>
            ))}
          </dl>
          <h3 className="eyebrow pt-4">{ui.plans.notes}</h3>
          <ul className="grid gap-2 text-ink-muted">
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  )
}
