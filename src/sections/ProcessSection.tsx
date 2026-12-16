import { useRef } from 'react'
import { Heading } from '@/components/ui/Heading'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type SiteContent } from '@/content/site'
import { WormLayer } from '@/features/worm/WormLayer'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { ProcessStep } from './process/ProcessStep'
import { StepCounter } from './process/StepCounter'
import { useStepProgress } from './process/useStepProgress'

export { stepNumber } from './process/ProcessStep'

const TITLE_ID = 'process-title'

interface ProcessSectionProps {
  readonly content: SiteContent['process']
}

/**
 * Cómo trabajamos: título fijo a la izquierda (≥ md; bajo el monograma, que
 * cuelga del header) con contador del paso
 * activo; a la derecha, los pasos en una <ol> sobre un raíl que se rellena
 * con el scroll. Cada paso se enciende al cruzar la línea de lectura.
 * Bajo el contador, un bowl de cristal (WormLayer) en el que cae una
 * gominola por paso leído. Con reduced-motion: todo visible y sin atenuar,
 * raíl lleno, todas las gominolas ya en el bowl.
 */
export function ProcessSection({ content }: ProcessSectionProps) {
  const list = useRef<HTMLOListElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const { active, reached } = useStepProgress({ list, fill }, reducedMotion)
  const { steps } = content
  // Una forma al bowl por paso leído; sin columna fija (móvil) el bowl no se ve
  // al leer los pasos: caen todas, en cascada, cuando aparece.
  const desktop = useMediaQuery('(min-width: 48rem)')
  const drops = desktop ? reached + 1 : steps.length

  return (
    <Section id={SECTION_IDS.process} labelledBy={TITLE_ID}>
      <div className="grid gap-stack md:grid-cols-12 md:gap-gutter">
        {/* ≥ md: columna fija de la altura de la pantalla (con tope: más baja que la lista, si no deja de ser fija); el bowl, al fondo. */}
        <div className="flex flex-col gap-10 md:sticky md:top-[calc(var(--spacing-header)+5.5rem)] md:col-span-5 md:h-[min(calc(100svh-var(--spacing-header)-7rem),46rem)] md:self-start">
          <Heading id={TITLE_ID} eyebrow={content.eyebrow} title={content.title} intro={content.intro} />
          <StepCounter active={active ?? steps.length - 1} total={steps.length} />
          {/* El bowl, abajo y a la vista mientras se leen los pasos; su lienzo baja 7 rem por debajo de la columna (más abajo sin que la columna deje de ser fija). */}
          <div className="relative h-[17rem] md:h-auto md:min-h-[14rem] md:flex-1">
            <WormLayer drops={drops} className="absolute inset-x-0 bottom-0 -z-10 h-[40rem] md:-bottom-28 md:h-[44rem]" />
          </div>
        </div>
        <div className="relative md:col-span-7">
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-ink/15" />
          <span
            ref={fill}
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-px origin-top bg-ink"
            style={reducedMotion ? undefined : { transform: 'scaleY(0)' }}
          />
          <ol ref={list} className="flex flex-col">
            {steps.map((step, index) => (
              <ProcessStep key={step.title} step={step} index={index} active={active === null || active === index} />
            ))}
          </ol>
        </div>
      </div>
    </Section>
  )
}
