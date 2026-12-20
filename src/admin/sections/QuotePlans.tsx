import type { Market, PaymentMode } from '@/content/budget-types'
import { ui } from '@/content/es/budget'
import { Money } from '../components/Money'
import { planById, plansFor, type Quote } from '../domain'
import { QuotePayment } from './QuotePayment'

interface QuotePlansProps {
  readonly quote: Quote
  readonly market: Market
  readonly onChange: (patch: { planId?: string; payment?: PaymentMode; prepayDiscount?: number; prepayYearTwo?: boolean }) => void
}

/** Elección de paquete (radios como tarjetas) y forma de pago. */
export function QuotePlans({ quote, market, onChange }: QuotePlansProps) {
  const plan = planById.get(quote.planId)
  return (
    <div className="glass grid gap-6 p-7">
      <fieldset className="grid gap-3">
        <legend className="eyebrow pb-3">{ui.quote.plan}</legend>
        <div className="grid gap-3 md:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))]">
          {plansFor(market).map((plan) => (
            <label
              key={plan.id}
              className="glass glass--quiet flex cursor-pointer gap-3 p-5"
            >
              <input
                type="radio"
                name="plan"
                aria-label={plan.name}
                checked={quote.planId === plan.id}
                onChange={() => onChange({ planId: plan.id })}
                className="mt-1.5 accent-ink"
              />
              <span className="grid gap-1">
                <span className="serif text-title">{plan.name}</span>
                <span className="text-ink-muted">
                  <Money amount={plan.monthly} market={market} />
                  {ui.perMonth}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {plan && <QuotePayment quote={quote} plan={plan} market={market} onChange={onChange} />}
    </div>
  )
}
