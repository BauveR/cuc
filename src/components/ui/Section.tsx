import type { ReactNode } from 'react'
import type { SectionId } from '@/content/site'
import { cx } from '@/lib/cx'

export type SectionTone = 'transparent' | 'paper' | 'surface' | 'inverse'

/**
 * Sobre la escena de líneas (fondo fijo): papel = transparente y superficie =
 * translúcida, para que la escena siga viéndose al avanzar. Inverso, opaco:
 * las líneas son de tinta y no se verían sobre él (pausa visual).
 */
const TONES: Readonly<Record<SectionTone, string>> = {
  transparent: '',
  paper: 'text-ink',
  surface: 'bg-surface/50 text-ink',
  inverse: 'bg-inverse text-on-inverse',
}

interface SectionProps {
  readonly id: SectionId
  /** id del encabezado que nombra la sección (landmark accesible). */
  readonly labelledBy: string
  readonly children: ReactNode
  readonly tone?: SectionTone
  readonly className?: string
  /** Pieza a sangre al inicio (sin márgenes de sección), p. ej. un vídeo. */
  readonly lead?: ReactNode
}

/**
 * Contenedor de sección: landmark <section> con nombre accesible, ancla
 * estable, data-section (para useSectionTriggers) y ritmo vertical común.
 */
export function Section({ id, labelledBy, children, tone = 'paper', className, lead }: SectionProps) {
  return (
    <section
      id={id}
      data-section={id}
      data-tone={tone}
      aria-labelledby={labelledBy}
      className={cx('px-gutter py-section', TONES[tone], className)}
    >
      {lead && <div className="-mx-gutter -mt-section mb-section">{lead}</div>}
      <div className="mx-auto flex w-full max-w-content flex-col gap-stack">{children}</div>
    </section>
  )
}
