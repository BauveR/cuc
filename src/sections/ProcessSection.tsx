import { useRef } from 'react'
import { Heading } from '@/components/ui/Heading'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type SiteContent } from '@/content/site'
import { WormLayer } from '@/features/worm/WormLayer'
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
 * Detrás del título, la lombriz de gominola (WormLayer). Con reduced-motion:
 * todo visible y sin atenuar, raíl lleno, la lombriz ya en reposo.
 */
export function ProcessSection({ content }: ProcessSectionProps) {
  const list = useRef<HTMLOListElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const active = useStepProgress({ list, fill }, reducedMotion)
  const { steps } = content

  return (
    <Section id={SECTION_IDS.process} labelledBy={TITLE_ID}>
      <div className="relative grid gap-stack md:grid-cols-12 md:gap-gutter">
        {/* Fondo (columna izquierda): flota arriba y cae casi al final de la sección. */}
        <WormLayer className="absolute bottom-[-3rem] left-0 -z-10 h-[34rem] w-full md:h-[52rem] md:w-5/12" />
        <div className="flex flex-col gap-10 md:sticky md:top-[calc(var(--spacing-header)+5.5rem)] md:col-span-5 md:self-start md:pb-40">
          <Heading id={TITLE_ID} eyebrow={content.eyebrow} title={content.title} intro={content.intro} />
          <StepCounter active={active ?? steps.length - 1} total={steps.length} />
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
