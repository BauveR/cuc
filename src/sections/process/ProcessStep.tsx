import type { ProcessStep as Step } from '@/content/types'
import { cx } from '@/lib/cx'

/** 1 → "01". Número decorativo: el orden ya lo comunica la <ol>. */
export const stepNumber = (index: number): string => String(index + 1).padStart(2, '0')

interface ProcessStepProps {
  readonly step: Step
  readonly index: number
  /** Cruzando la línea de lectura (o sin animación: todos). */
  readonly active: boolean
}

/**
 * Un paso: punto en el raíl, número, título y descripción. Activo = tinta y
 * punto lleno; inactivo = tinta atenuada (contraste AA: sin opacidad en el
 * texto). Transiciones de color cortas; nada con reduced-motion.
 */
export function ProcessStep({ step, index, active }: ProcessStepProps) {
  return (
    <li
      data-active={active}
      className="group relative grid gap-3 py-10 pl-8 md:grid-cols-[4.5rem_1fr] md:gap-6 md:py-14 md:pl-12"
    >
      <span
        aria-hidden="true"
        className="absolute top-12 left-0 size-2 -translate-x-1/2 rounded-full border border-ink bg-paper transition-colors duration-500 group-data-[active=true]:bg-ink motion-reduce:transition-none md:top-16"
      />
      <span
        aria-hidden="true"
        className="text-title font-semibold text-ink-muted tabular-nums transition-colors duration-500 group-data-[active=true]:text-ink motion-reduce:transition-none"
      >
        {stepNumber(index)}
      </span>
      <div className="flex flex-col gap-3">
        <h3
          className={cx(
            'text-title font-semibold transition-colors duration-500 motion-reduce:transition-none',
            active ? 'text-ink' : 'text-ink-muted',
          )}
        >
          {step.title}
        </h3>
        <p className="max-w-prose text-lead text-ink-muted">{step.description}</p>
      </div>
    </li>
  )
}
