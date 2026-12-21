import { stepNumber } from './ProcessStep'

interface StepCounterProps {
  readonly active: number
  readonly total: number
}

/**
 * Contador "02 / 05" junto al título fijo. Los dígitos son una tira que se
 * desplaza (tipo cuentakilómetros) al cambiar de paso. Decorativo: la lista
 * ordenada ya comunica el orden (aria-hidden).
 */
export function StepCounter({ active, total }: StepCounterProps) {
  return (
    <p aria-hidden="true" className="hidden items-baseline gap-2 text-headline font-semibold tabular-nums md:flex">
      <span className="relative inline-flex h-[1lh] flex-col overflow-hidden">
        <span
          className="flex flex-col transition-transform duration-700 ease-out motion-reduce:transition-none"
          // % de la propia tira (total líneas): una línea = 100 / total.
          style={{ transform: `translateY(${(-active * 100) / total}%)` }}
        >
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className="h-[1lh]">
              {stepNumber(i)}
            </span>
          ))}
        </span>
      </span>
      <span className="text-title text-ink-muted">/ {stepNumber(total - 1)}</span>
    </p>
  )
}
