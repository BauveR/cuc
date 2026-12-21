import type { Market, PaymentMode, Plan } from '@/content/budget-types'
import { prepay, ui } from '@/content/es/budget'
import { Money } from '../components/Money'
import { extraById, quoteTotals, round2, type Quote } from '../domain'

type PaymentPatch = { payment?: PaymentMode; prepayDiscount?: number; prepayYearTwo?: boolean }

interface QuotePaymentProps {
  readonly quote: Quote
  readonly plan: Plan
  readonly market: Market
  readonly onChange: (patch: PaymentPatch) => void
}

const PAYMENTS: readonly PaymentMode[] = ['monthly', 'upfront']

/** 12 cuotas o pago completo del año 1, año 2 prepagado y descuento por adelantar. */
export function QuotePayment({ quote, plan, market, onChange }: QuotePaymentProps) {
  const saving = quoteTotals(quote, plan, extraById).prepaySaving
  const prepaying = quote.payment === 'upfront' || quote.prepayYearTwo
  return (
    <div className="hairline grid gap-5 border-t pt-6">
      <div role="radiogroup" aria-label={ui.quote.payment.label} className="flex flex-wrap items-center gap-4">
        <span className="eyebrow" aria-hidden="true">
          {ui.quote.payment.label}
        </span>
        <span className="segmented">
          {PAYMENTS.map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={quote.payment === mode}
              onClick={() => onChange({ payment: mode })}
            >
              {ui.quote.payment[mode]}
            </button>
          ))}
        </span>
      </div>
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={quote.prepayYearTwo}
          onChange={(e) => onChange({ prepayYearTwo: e.target.checked })}
          className="mt-1 accent-ink"
        />
        <span>{prepay.yearTwo}</span>
      </label>
      {prepaying && (
        <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
          <label className="label w-60">
            {prepay.discount} (%)
            <input
              type="number"
              min={0}
              max={prepay.maxDiscount * 100}
              step={0.5}
              value={round2(quote.prepayDiscount * 100)}
              onChange={(e) => onChange({ prepayDiscount: (Number(e.target.value) || 0) / 100 })}
              className="field figure"
            />
          </label>
          <p className="grid gap-1 text-ink-muted">
            <span>
              {prepay.saving}: <Money amount={saving} market={market} className="text-ink" />
            </span>
            <span className="text-caption">{prepay.discountHint}</span>
          </p>
        </div>
      )}
    </div>
  )
}
