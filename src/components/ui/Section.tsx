import type { ReactNode } from 'react'
import type { SectionId } from '@/content/site'
import { cx } from '@/lib/cx'

export type SectionTone = 'transparent' | 'paper' | 'surface' | 'inverse' | 'night'

/**
 * Sobre la escena de líneas (fondo fijo): papel = transparente y superficie =
 * translúcida, para que la escena siga viéndose al avanzar. Inverso, opaco:
 * las líneas son de tinta y no se verían sobre él (pausa visual). Noche:
 * transparente; mientras está en pantalla el fondo fijo pasa a azul y las
 * líneas a blanco (useNightZones), y se ven a través de la sección.
 */
const TONES: Readonly<Record<SectionTone, string>> = {
  transparent: '',
  paper: 'text-ink',
  surface: 'bg-surface/50 text-ink',
  inverse: 'bg-inverse text-on-inverse',
  // Transparente: el azul y las líneas blancas los pone la escena de fondo; el texto se invierte en index.css.
  night: 'text-ink',
}

interface SectionProps {
  readonly id: SectionId
  /** id del encabezado que nombra la sección (landmark accesible). */
  readonly labelledBy: string
  readonly children: ReactNode
  readonly tone?: SectionTone
  readonly className?: string
  /** A sangre: sin márgenes de sección (p. ej. una escena de vídeo a pantalla completa). */
  readonly bleed?: boolean
}

/**
 * Contenedor de sección: landmark <section> con nombre accesible, ancla
 * estable, data-section (para useSectionTriggers) y ritmo vertical común.
 */
export function Section({ id, labelledBy, children, tone = 'paper', className, bleed = false }: SectionProps) {
  return (
    <section
      id={id}
      data-section={id}
      data-tone={tone}
      aria-labelledby={labelledBy}
      className={cx(!bleed && 'px-gutter py-section', TONES[tone], className)}
    >
      {bleed ? children : <div className="mx-auto flex w-full max-w-content flex-col gap-stack">{children}</div>}
    </section>
  )
}
