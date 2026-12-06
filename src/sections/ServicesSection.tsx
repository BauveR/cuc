import { Card } from '@/components/ui/Card'
import { Heading } from '@/components/ui/Heading'
import { Section } from '@/components/ui/Section'
import { SplitBlock } from '@/components/ui/SplitBlock'
import { SECTION_IDS, type SiteContent } from '@/content/site'
import { ParallaxImage } from '@/features/parallax/ParallaxImage'

const TITLE_ID = 'services-title'

interface ServicesSectionProps {
  readonly content: SiteContent['services']
  /** Alt de la foto en capas (parallax) que acompaña al titular. */
  readonly imageAlt: string
}

/** Titular + foto en parallax (6 + 6) y grid de servicios: 1 → 2 → 3 columnas. */
export function ServicesSection({ content, imageAlt }: ServicesSectionProps) {
  return (
    <Section id={SECTION_IDS.services} labelledBy={TITLE_ID}>
      <SplitBlock media={<ParallaxImage alt={imageAlt} />}>
        <Heading id={TITLE_ID} eyebrow={content.eyebrow} title={content.title} intro={content.intro} />
      </SplitBlock>
      <ul className="grid gap-x-gutter gap-y-stack md:grid-cols-2 lg:grid-cols-3">
        {content.items.map((service) => (
          <li key={service.id}>
            <Card title={service.title}>
              <p className="text-ink-muted">{service.summary}</p>
              <ul className="flex flex-col gap-2 text-body">
                {service.points.map((point) => (
                  <li key={point} className="before:mr-2 before:content-['—']">
                    {point}
                  </li>
                ))}
              </ul>
            </Card>
          </li>
        ))}
      </ul>
    </Section>
  )
}
