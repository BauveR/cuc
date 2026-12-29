import { Heading } from '@/components/ui/Heading'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type SiteContent } from '@/content/site'

const TITLE_ID = 'services-title'
const index = (i: number): string => String(i + 1).padStart(2, '0')

interface ServicesSectionProps {
  readonly content: SiteContent['services']
}

/**
 * Los servicios contratables, en lista editorial sobre la rejilla de 12
 * columnas: titular a la izquierda (fijo al hacer scroll en ≥ lg) y, a la
 * derecha, una fila por servicio con índice, categoría, afirmación y
 * descripción. Tinta sobre papel, como el resto de secciones de texto.
 */
export function ServicesSection({ content }: ServicesSectionProps) {
  return (
    <Section id={SECTION_IDS.services} labelledBy={TITLE_ID}>
      <div className="grid gap-stack lg:grid-cols-12 lg:gap-gutter">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--spacing-header)+var(--spacing-stack))]">
            <Heading id={TITLE_ID} eyebrow={content.eyebrow} title={content.title} intro={content.intro} />
          </div>
        </div>
        <ol className="flex flex-col lg:col-span-7 lg:col-start-6">
          {content.items.map((service, i) => (
            <li
              key={service.id}
              className="grid gap-2 border-t border-ink py-6 last:border-b md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)] md:gap-gutter"
            >
              <p className="flex gap-3 text-caption font-medium uppercase">
                <span aria-hidden="true" className="tabular-nums text-ink-muted">
                  {index(i)}
                </span>
                {service.name}
              </p>
              <div className="flex flex-col gap-2">
                <h3 className="text-[length:clamp(1.5rem,2.2vw,2.25rem)] leading-[1] font-semibold tracking-[-0.03em]">
                  {service.claim}
                </h3>
                <p className="max-w-prose text-lead text-ink-muted">{service.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
