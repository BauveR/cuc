import type { PlanMarket, PlansContent } from '@/content/site'

interface MarketToggleProps {
  readonly content: PlansContent['markets']
  readonly value: PlanMarket
  readonly onChange: (market: PlanMarket) => void
}

const MARKETS: readonly PlanMarket[] = ['es', 'mx']

/**
 * Selector segmentado España / México (radios nativos: teclado y lectores de
 * pantalla sin trucos). Sobre el fondo noche: píldora de cristal y la opción
 * activa en claro.
 */
export function MarketToggle({ content, value, onChange }: MarketToggleProps) {
  return (
    <fieldset className="flex flex-wrap items-center gap-3">
      <legend className="sr-only">{content.legend}</legend>
      <span aria-hidden="true" className="text-caption font-medium uppercase text-on-inverse-muted">
        {content.legend}
      </span>
      <div className="inline-flex rounded-full border border-on-inverse/20 bg-on-inverse/[0.06] p-1 backdrop-blur-md">
        {MARKETS.map((market) => (
          <label key={market} className="relative cursor-pointer">
            <input
              type="radio"
              name="plan-market"
              value={market}
              checked={value === market}
              onChange={() => onChange(market)}
              className="peer absolute inset-0 size-full cursor-pointer opacity-0"
            />
            <span className="inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-body text-on-inverse transition-colors peer-checked:bg-on-inverse peer-checked:text-night peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-on-inverse">
              {content.options[market].label}
              <span className="text-caption opacity-70">{content.options[market].currency}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
