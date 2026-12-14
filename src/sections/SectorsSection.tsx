import { useRef } from 'react'
import { Card } from '@/components/ui/Card'
import { Heading } from '@/components/ui/Heading'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type MediaContent, type SiteContent } from '@/content/site'
import { useSideEntrance } from '@/hooks/useSideEntrance'
import { CityFrame } from './CityFrame'

const TITLE_ID = 'sectors-title'

interface SectorsSectionProps {
  readonly content: SiteContent['sectors']
  /** Alt de las fotos de ciudad. */
  readonly media: Pick<MediaContent, 'city-barcelona' | 'city-cdmx'>
}

/**
 * Sectores de pymes de Barcelona y CDMX: las dos ciudades en pareja
 * (Barcelona a la izquierda; a la derecha, titular y debajo CDMX), entrando
 * cada una desde su lado con parallax interno a distinta velocidad, y los
 * sectores con los que trabajamos. Móvil: titular arriba y fotos en 2 columnas.
 */
export function SectorsSection({ content, media }: SectorsSectionProps) {
  const citiesRef = useRef<HTMLDivElement>(null)
  useSideEntrance(citiesRef)

  return (
    <Section id={SECTION_IDS.sectors} labelledBy={TITLE_ID} tone="surface">
      <div ref={citiesRef} className="grid grid-cols-2 items-start gap-gutter overflow-x-clip md:grid-cols-12">
        <div className="col-span-2 md:col-span-5 md:col-start-8 md:row-start-1 md:self-end lg:col-span-4 lg:col-start-8">
          <Heading id={TITLE_ID} eyebrow={content.eyebrow} title={content.title} intro={content.intro} />
        </div>
        <CityFrame
          id="city-barcelona"
          alt={media['city-barcelona']}
          name={content.cities.barcelona}
          side="start"
          depth={8}
          className="md:col-span-5 md:row-span-2 md:row-start-1 lg:col-span-4 lg:col-start-2"
        />
        <CityFrame
          id="city-cdmx"
          alt={media['city-cdmx']}
          name={content.cities.cdmx}
          side="end"
          depth={5}
          className="mt-section md:col-span-5 md:col-start-8 md:row-start-2 md:mt-stack lg:col-span-4 lg:col-start-8"
        />
      </div>
      <ul className="grid gap-x-gutter gap-y-stack sm:grid-cols-2 lg:grid-cols-3">
        {content.items.map((sector) => (
          <li key={sector.id}>
            <Card title={sector.name}>
              <p className="text-ink-muted">{sector.description}</p>
            </Card>
          </li>
        ))}
      </ul>
    </Section>
  )
}
