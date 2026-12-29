import { Card } from '@/components/ui/Card'
import { Heading } from '@/components/ui/Heading'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type SiteContent } from '@/content/site'

const TITLE_ID = 'trust-title'

interface TrustSectionProps {
  readonly content: SiteContent['trust']
}

/**
 * Confianza, justo antes del cierre: titular y los cuatro compromisos en
 * rejilla 2 × 2 (en ≥ md), cada uno con su afirmación y la explicación.
 */
export function TrustSection({ content }: TrustSectionProps) {
  return (
    <Section id={SECTION_IDS.trust} labelledBy={TITLE_ID}>
      <div className="grid gap-stack lg:grid-cols-12 lg:gap-gutter">
        <div className="lg:col-span-4">
          <Heading id={TITLE_ID} eyebrow={content.eyebrow} title={content.title} />
        </div>
        <ul className="grid gap-x-gutter gap-y-stack md:grid-cols-2 lg:col-span-8">
          {content.items.map((point) => (
            <li key={point.id} className="flex">
              <Card title={point.title} className="w-full">
                <p className="text-lead text-ink-muted">{point.description}</p>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
