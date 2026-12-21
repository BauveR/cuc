import { useRef } from 'react'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type Highlight, type SiteContent } from '@/content/site'
import { ParallaxImage } from '@/features/parallax/ParallaxImage'
import { useStepRelay } from '@/hooks/useStepRelay'
import { cx } from '@/lib/cx'

const TITLE_ID = 'services-title'

/**
 * Escena (≥ 1024 px y sin reduced-motion): las celdas laterales se superponen
 * para que los pasos se releven en el mismo sitio. En otro caso, todo apilado.
 */
const CELL = {
  start: 'motion-safe:lg:col-start-1 motion-safe:lg:row-start-1 motion-safe:lg:items-end motion-safe:lg:text-right',
  end: 'motion-safe:lg:col-start-3 motion-safe:lg:row-start-1',
} as const

type Side = keyof typeof CELL
const sideOf = (i: number): Side => (i % 2 === 0 ? 'start' : 'end')
const index = (i: number): string => String(i + 1).padStart(2, '0')

interface ServicesSectionProps {
  readonly content: SiteContent['services']
  /** Alt de la foto en capas (parallax) del centro de la escena. */
  readonly imageAlt: string
}

/**
 * Escena editorial: la foto en parallax queda fija en el centro (40 % del
 * ancho) mientras, con el scroll, se relevan a sus lados el titular +
 * entradilla y luego los 7 argumentos, alternando izquierda/derecha
 * (useStepRelay). Las capas de la foto siguen moviéndose todo el recorrido.
 * Móvil, tablet o reduced-motion: titular, foto y lista apilados, sin fijar.
 */
export function ServicesSection({ content, imageAlt }: ServicesSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  useStepRelay(trackRef)

  return (
    // Con escena, sin margen inferior: lo siguiente (vídeo de Integraciones)
    // entra justo cuando se suelta el último paso.
    <Section id={SECTION_IDS.services} labelledBy={TITLE_ID} className="motion-safe:lg:pb-0">
      <div ref={trackRef} data-parallax-track className="motion-safe:lg:h-[700svh]">
        <div className="grid gap-stack motion-safe:lg:sticky motion-safe:lg:top-header motion-safe:lg:h-[calc(100svh-var(--spacing-header))] motion-safe:lg:grid-cols-[3fr_4fr_3fr] motion-safe:lg:items-center motion-safe:lg:gap-gutter">
          <header data-step="0" data-side="start" className={cx('flex flex-col gap-4', CELL.start)}>
            <p className="text-caption font-medium text-ink-muted uppercase">{content.eyebrow}</p>
            <h2 id={TITLE_ID} className="max-w-md text-headline font-semibold break-words">
              {content.title}
            </h2>
          </header>

          {/* data-runner-ground: aquí aterriza el personaje 3D (RUNNER.drops). */}
          <div data-runner-ground className="mx-auto w-3/5 md:w-2/5 motion-safe:lg:col-start-2 motion-safe:lg:row-start-1 motion-safe:lg:w-full motion-safe:lg:max-w-[calc((100svh-var(--spacing-header)-2*var(--spacing-stack))*0.8)]">
            <ParallaxImage alt={imageAlt} sizes="(min-width: 768px) 40vw, 60vw" />
          </div>

          <p data-step="0" data-side="end" className={cx('max-w-xs text-lead text-ink-muted', CELL.end)}>
            {content.intro}
          </p>

          <ol className="flex flex-col motion-safe:lg:contents">
            {content.items.map((item, i) => (
              <HighlightStep key={item.id} item={item} i={i} />
            ))}
          </ol>
        </div>
      </div>
    </Section>
  )
}

/** Paso i + 1 del relevo: índice, palabra clave a gran escala y afirmación. */
function HighlightStep({ item, i }: { readonly item: Highlight; readonly i: number }) {
  const side = sideOf(i)
  return (
    <li
      data-step={i + 1}
      data-side={side}
      className={cx('flex flex-col gap-3 border-t border-ink py-6 motion-safe:lg:border-0 motion-safe:lg:py-0', CELL[side])}
    >
      <span aria-hidden="true" className="text-caption font-medium tabular-nums text-ink-muted">
        {index(i)}
      </span>
      <h3 className="text-[length:clamp(2rem,3.4vw,6rem)] leading-[0.85] font-semibold tracking-[-0.05em] uppercase">
        {item.title}
      </h3>
      <p className="max-w-xs text-lead">
        <span className="font-medium">{item.claim}</span>
        {item.detail && <span className="text-ink-muted"> {item.detail}</span>}
      </p>
    </li>
  )
}
