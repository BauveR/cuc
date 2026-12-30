import { Heading } from '@/components/ui/Heading'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type SiteContent } from '@/content/site'

const TITLE_ID = 'trust-title'
const index = (i: number): string => String(i + 1).padStart(2, '0')

interface TrustSectionProps {
  readonly content: SiteContent['trust']
}

/**
 * Propuesta de valor: sección propia, antes de Contacto. Formato editorial:
 * titular y, debajo, los cuatro compromisos en columnas con filete, el índice
 * a gran escala (como los valores de Por qué), la afirmación y su prueba.
 * Entran en cascada (data-entrance, useEntrances). 2 columnas en tablet, 1 en móvil.
 */
export function TrustSection({ content }: TrustSectionProps) {
  return (
    <Section id={SECTION_IDS.trust} labelledBy={TITLE_ID}>
      <div className="flex flex-col gap-section">
        <Heading id={TITLE_ID} eyebrow={content.eyebrow} title={content.title} />
        <ol className="grid gap-x-gutter gap-y-stack sm:grid-cols-2 lg:grid-cols-4">
          {content.items.map((point, i) => (
            <li key={point.id} data-entrance className="flex flex-col gap-4 border-t border-ink pt-6">
              <span
                aria-hidden="true"
                className="text-[length:clamp(3rem,6vw,7rem)] leading-[0.85] font-semibold tracking-[-0.05em] tabular-nums"
              >
                {index(i)}
              </span>
              <h3 className="text-title font-semibold">{point.title}</h3>
              <p className="max-w-xs text-lead text-ink-muted">{point.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
