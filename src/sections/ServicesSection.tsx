import { useRef } from 'react'
import { RevealText } from '@/components/RevealText/RevealText'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type SiteContent } from '@/content/site'
import { ParallaxImage } from '@/features/parallax/ParallaxImage'
import { useDrawRules } from '@/hooks/useDrawRules'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useSideReveal } from '@/hooks/useSideReveal'

const TITLE_ID = 'services-title'

interface ServicesSectionProps {
  readonly content: SiteContent['services']
  /** Alt de la foto en capas (parallax) centrada entre los textos. */
  readonly imageAlt: string
}

const index = (i: number): string => String(i + 1).padStart(2, '0')

/**
 * Foto en parallax centrada (40 % del ancho) con los textos de la sección en
 * los laterales, convergiendo hacia ella (escritorio): antetítulo + titular a
 * la izquierda (alineados a la imagen), entradilla a la derecha. Aparecen y
 * desaparecen al ritmo del scroll (useSideReveal). Después, la lista.
 * Lenguaje editorial minimal: contraste extremo de escalas (palabra clave
 * enorme en mayúsculas vs. afirmación pequeña), índice numerado y filetes.
 * Movimiento sobrio: el filete se dibuja, la palabra sube por línea
 * (RevealText) y en hover la fila se desplaza y el índice toma el acento.
 */
export function ServicesSection({ content, imageAlt }: ServicesSectionProps) {
  const introRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const motion = !usePrefersReducedMotion()
  useSideReveal(introRef, motion)
  useDrawRules(listRef, motion)

  return (
    <Section id={SECTION_IDS.services} labelledBy={TITLE_ID}>
      <div className="flex flex-col gap-section">
        <div ref={introRef} className="grid items-center gap-stack lg:grid-cols-[3fr_4fr_3fr] lg:gap-gutter">
          <header className="flex flex-col gap-4 lg:items-end lg:text-right">
            <p data-side="start" className="text-caption font-medium text-ink-muted uppercase">
              {content.eyebrow}
            </p>
            <h2 data-side="start" id={TITLE_ID} className="max-w-md text-headline font-semibold break-words">
              {content.title}
            </h2>
          </header>
          <div className="mx-auto w-3/5 md:w-2/5 lg:w-full">
            <ParallaxImage alt={imageAlt} sizes="(min-width: 768px) 40vw, 60vw" />
          </div>
          <p data-side="end" className="max-w-xs text-lead text-ink-muted">
            {content.intro}
          </p>
        </div>

        <ol ref={listRef} className="border-b border-ink">
          {content.items.map((item, i) => (
            <li key={item.id} className="group relative grid grid-cols-12 gap-x-gutter gap-y-3 py-6 md:py-8">
              <span data-rule aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-ink" />
              <span
                aria-hidden="true"
                className="col-span-2 pt-2 text-caption font-medium tabular-nums text-ink-muted transition-colors duration-300 group-hover:text-accent lg:col-span-1"
              >
                {index(i)}
              </span>
              <RevealText
                as="h3"
                className="col-span-10 text-[length:clamp(2rem,0.8rem+5vw,7rem)] leading-[0.85] font-semibold tracking-[-0.05em] uppercase motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out-expo motion-safe:group-hover:translate-x-3 lg:col-span-7"
              >
                {item.title}
              </RevealText>
              <p className="col-span-10 col-start-3 max-w-sm text-lead lg:col-span-4 lg:col-start-auto lg:self-end">
                <span className="font-medium">{item.claim}</span>
                {item.detail && <span className="text-ink-muted"> {item.detail}</span>}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
