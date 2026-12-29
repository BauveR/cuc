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
 * izquierda y CDMX a la derecha, a la misma altura y empezando donde
 * termina el texto de la sección; entre ellas, el titular y debajo
 * los sectores (alternan lado), repartidos a intervalos iguales en el alto
 * de las fotos: el 01 arranca en su borde superior y el 07 acaba en el
 * inferior (sin el pie). Si el texto es más alto que las fotos, las fotos se
 * alargan hasta él (CityFrame stretch). Aparecen con el scroll. Las fotos entran
 * cada una desde su lado con parallax interno a distinta velocidad.
 * Menos ancho: titular arriba, fotos alineadas y sectores en rejilla debajo.
 */
export function SectorsSection({ content, media }: SectorsSectionProps) {
  const citiesRef = useRef<HTMLDivElement>(null)
  useSideEntrance(citiesRef)

  return (
    <Section id={SECTION_IDS.sectors} labelledBy={TITLE_ID} tone="surface">
      <div ref={citiesRef} className="grid grid-cols-2 items-start gap-gutter overflow-x-clip md:grid-cols-12">
        <div className="col-span-2 md:col-span-12 lg:col-span-4 lg:col-start-5 lg:row-start-1 lg:px-stack">
          <Heading id={TITLE_ID} eyebrow={content.eyebrow} title={content.title} intro={content.intro} />
        </div>
        <CityFrame
          id="city-barcelona"
          alt={media['city-barcelona']}
          name={content.cities.barcelona}
          side="start"
          depth={8}
          className="md:col-span-5 md:row-start-2 lg:col-span-4 lg:mt-stack lg:self-stretch"
        />
        <CityFrame
          id="city-cdmx"
          alt={media['city-cdmx']}
          name={content.cities.cdmx}
          side="end"
          depth={5}
          className="md:col-span-5 md:col-start-8 md:row-start-2 lg:col-span-4 lg:col-start-9 lg:mt-stack lg:self-stretch"
        />
        <ul className="col-span-2 mt-section grid gap-x-gutter gap-y-stack sm:grid-cols-2 md:col-span-12 md:row-start-3 lg:col-span-4 lg:col-start-5 lg:row-start-2 lg:mt-stack lg:flex lg:flex-col lg:justify-between lg:gap-y-3 lg:self-stretch lg:px-stack lg:pb-[calc(0.75rem+var(--text-caption)*1.1)]">
          {content.items.map((sector, i) => (
            <li
              key={sector.id}
              data-enter="up"
              className={cx('lg:w-4/5', i % 2 === 0 ? 'lg:self-start' : 'lg:self-end lg:text-right')}
            >
              <article className="flex flex-col gap-2 border-t border-ink pt-4 lg:gap-1 lg:pt-3">
                <h3
                  className={cx(
                    'flex flex-col gap-2 text-title font-semibold lg:flex-row lg:items-baseline lg:gap-3',
                    i % 2 === 1 && 'lg:flex-row-reverse',
                  )}
                >
                  <span aria-hidden="true" className="text-caption font-medium tabular-nums text-ink-muted">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {sector.name}
                </h3>
                <p className="text-body text-ink-muted">{sector.description}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
