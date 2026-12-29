import { useRef, useState } from 'react'
import { Heading } from '@/components/ui/Heading'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, anchor, type PlanKind, type PlanMarket, type SiteContent } from '@/content/site'
import { MarketToggle } from '@/features/plans/MarketToggle'
import { PlanCard } from '@/features/plans/PlanCard'
import { INSTALMENTS, comboSaving, defaultMarket, fill, money, planPrices } from '@/features/plans/pricing'
import { usePlanReveal } from '@/features/plans/usePlanReveal'

const TITLE_ID = 'plans-title'

/** Acentos de la escena synthwave: cian, rosa neón, sol y violeta. */
const ACCENT: Readonly<Record<PlanKind | 'custom', string>> = {
  agent: '#5ff2ff',
  basic: '#ff5fc8',
  combo: '#ffb24a',
  custom: '#b99cff',
}

interface PlansSectionProps {
  readonly content: SiteContent['plans']
}

/**
 * Planes, entre Servicios (escena 3D) y Cómo trabajamos, sobre el mismo azul
 * noche sólido que los une sin corte. Selector de mercado (por defecto según
 * la zona horaria) y cuatro tarjetas de cristal: agente, paquete, combo
 * (destacado, con su ahorro) y a medida. Importes del gestor de presupuestos.
 * Las tarjetas se despliegan al bajar (usePlanReveal).
 */
export function PlansSection({ content }: PlansSectionProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const [market, setMarket] = useState<PlanMarket>(defaultMarket)
  usePlanReveal(gridRef)

  const currency = content.markets.options[market].currency
  const prices = planPrices(market)
  const { labels } = content
  const contact = anchor(SECTION_IDS.contact)
  const includesOf = (kind: PlanKind, includes: readonly string[]) =>
    kind === 'combo' ? [fill(content.comboIncludes, { agent: content.plans.agent.name, basic: content.plans.basic.name })] : includes

  return (
    <Section id={SECTION_IDS.plans} labelledBy={TITLE_ID} tone="night">
      <div className="flex flex-col gap-stack md:flex-row md:items-end md:justify-between md:gap-gutter">
        <Heading id={TITLE_ID} eyebrow={content.eyebrow} title={content.title} intro={content.intro} />
        <MarketToggle content={content.markets} value={market} onChange={setMarket} />
      </div>
      <div ref={gridRef} className="grid items-stretch gap-gutter pt-stack md:grid-cols-2 xl:grid-cols-4">
        {prices.map((price) => (
          <PlanCard
            key={price.kind}
            {...content.plans[price.kind]}
            price={money(price.monthly, currency)}
            priceSuffix={labels.perMonth}
            terms={[
              fill(labels.instalments, { count: INSTALMENTS, amount: money(price.upfront, currency) }),
              fill(labels.maintenance, { amount: money(price.maintenance, currency) }),
            ]}
            includesLabel={labels.includes}
            includes={includesOf(price.kind, price.includes)}
            action={{ label: labels.action, href: contact }}
            accent={ACCENT[price.kind]}
            featured={price.kind === 'combo'}
            {...(price.kind === 'combo' && { badge: fill(content.comboBadge, { amount: money(comboSaving(prices), currency) }) })}
          />
        ))}
        <PlanCard
          name={content.custom.name}
          summary={content.custom.summary}
          price={content.custom.price}
          terms={[]}
          includesLabel={labels.includes}
          includes={content.custom.includes}
          action={{ label: content.custom.action, href: contact }}
          accent={ACCENT.custom}
        />
      </div>
      <p className="text-caption text-on-inverse-muted">{content.note[market]}</p>
    </Section>
  )
}
