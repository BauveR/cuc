import { useRef } from 'react'
import { Heading } from '@/components/ui/Heading'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type SiteContent } from '@/content/site'
import { ProcessTube } from '@/features/glassTube/ProcessTube'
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
 * Con reduced-motion: todo visible y sin atenuar, raíl lleno.
 * Bajo el contador, el monograma de cristal con neón gira con el scroll (≥ md).
 */
export function ProcessSection({ content }: ProcessSectionProps) {
  const list = useRef<HTMLOListElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const active = useStepProgress({ list, fill }, reducedMotion)
  const { steps } = content

  return (
    <Section id={SECTION_IDS.process} labelledBy={TITLE_ID} tone="night">
      <div className="grid gap-stack md:grid-cols-12 md:gap-gutter">
        <div className="flex flex-col gap-10 md:sticky md:top-[calc(var(--spacing-header)+5.5rem)] md:col-span-5 md:self-start">
          <Heading id={TITLE_ID} eyebrow={content.eyebrow} title={content.title} intro={content.intro} />
          <StepCounter active={active ?? steps.length - 1} total={steps.length} />
          {/* Solo ≥ md: aquí la columna va fija y el tubo gira mientras pasan los pasos. */}
          <ProcessTube trigger={list} className="hidden h-(--tube-h) w-[calc(var(--tube-h)*48/98)] self-center [--tube-h:clamp(15rem,48vh,30rem)] md:block" />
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
