import { Card } from '@/components/ui/Card'
import { Heading } from '@/components/ui/Heading'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type SiteContent } from '@/content/site'

const TITLE_ID = 'seo-title'
const index = (i: number): string => String(i + 1).padStart(2, '0')

interface SeoSectionProps {
  readonly content: SiteContent['seo']
}

/**
 * SEO local: cabecera editorial, los cuatro puntos que incluye en tarjetas
 * con filete (fila de 4 en ≥ lg) y el aviso honesto al pie, sin promesas de
 * posición en Google.
 */
export function SeoSection({ content }: SeoSectionProps) {
  return (
    // Pantalla completa en escritorio, contenido centrado: entre el hero y Por qué ya no es un trozo suelto.
    <Section id={SECTION_IDS.seo} labelledBy={TITLE_ID} className="lg:flex lg:min-h-svh lg:items-center">
      <div className="flex flex-col gap-stack">
        <Heading id={TITLE_ID} eyebrow={content.eyebrow} title={content.title} intro={content.intro} />
        <ol className="grid gap-x-gutter gap-y-stack sm:grid-cols-2 lg:grid-cols-4">
          {content.items.map((point, i) => (
            <li key={point.id} data-entrance className="flex">
              <Card title={point.title} kicker={index(i)} className="w-full">
                <p className="text-lead text-ink-muted">{point.description}</p>
              </Card>
            </li>
          ))}
        </ol>
        <p data-entrance className="flex max-w-prose gap-3 text-body text-ink-muted">
          <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
          {content.note}
        </p>
      </div>
    </Section>
  )
}
