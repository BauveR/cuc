import { useRef } from 'react'
import { Heading } from '@/components/ui/Heading'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type MediaContent, type SiteContent } from '@/content/site'
import { useSideEntrance } from '@/hooks/useSideEntrance'
import { cx } from '@/lib/cx'
import { CityFrame } from './CityFrame'

const TITLE_ID = 'sectors-title'

interface SectorsSectionProps {
  readonly content: SiteContent['sectors']
  /** Alt de las fotos de ciudad. */
  readonly media: Pick<MediaContent, 'city-barcelona' | 'city-cdmx'>
}

/**
 * Sectores de pymes de Barcelona y CDMX. ≥ 1024 px: Barcelona pegada a la
 * izquierda y CDMX a la derecha (más baja); entre ellas, el titular y debajo
 * los sectores flotando (alternan lado) y apareciendo con el scroll. Las fotos entran
 * cada una desde su lado con parallax interno a distinta velocidad.
 * Menos ancho: titular arriba, fotos en 2 columnas y sectores en rejilla debajo.
 */
export function SectorsSection({ content, media }: SectorsSectionProps) {
  const citiesRef = useRef<HTMLDivElement>(null)
  useSideEntrance(citiesRef)

  return (
    <Section id={SECTION_IDS.sectors} labelledBy={TITLE_ID} tone="surface">
      <div ref={citiesRef} className="grid grid-cols-2 items-start gap-gutter overflow-x-clip md:grid-cols-12">
        <div className="col-span-2 md:col-span-5 md:col-start-8 md:row-start-1 lg:col-span-4 lg:col-start-5 lg:px-stack">
          <Heading id={TITLE_ID} eyebrow={content.eyebrow} title={content.title} intro={content.intro} />
        </div>
        <CityFrame
          id="city-barcelona"
          alt={media['city-barcelona']}
          name={content.cities.barcelona}
          side="start"
          depth={8}
          className="md:col-span-5 md:row-span-2 md:row-start-1 lg:col-span-4"
        />
        <CityFrame
          id="city-cdmx"
          alt={media['city-cdmx']}
          name={content.cities.cdmx}
          side="end"
          depth={5}
          className="mt-section md:col-span-5 md:col-start-8 md:row-start-2 md:mt-stack lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1 lg:mt-[min(30svh,16rem)]"
        />
        <ul className="col-span-2 mt-section grid gap-x-gutter gap-y-stack sm:grid-cols-2 md:col-span-12 md:row-start-3 lg:col-span-4 lg:col-start-5 lg:row-start-2 lg:mt-stack lg:flex lg:flex-col lg:gap-y-8 lg:px-stack">
          {content.items.map((sector, i) => (
            <li
              key={sector.id}
              data-enter="up"
              className={cx('lg:w-4/5', i % 2 === 0 ? 'lg:self-start' : 'lg:self-end lg:text-right')}
            >
              <article className="flex flex-col gap-2 border-t border-ink pt-4">
                <span aria-hidden="true" className="text-caption font-medium tabular-nums text-ink-muted">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="text-title font-semibold">{sector.name}</h3>
                <p className="text-body text-ink-muted">{sector.description}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
