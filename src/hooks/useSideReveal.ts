import type { RefObject } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'

export const SIDE_REVEAL = {
  /** Desplazamiento lateral (px): corto, gesto minimal. */
  shift: 32,
  /** Escalonado entre piezas (en unidades de la línea de tiempo). */
  stagger: 0.15,
  /** Tramo en el que todo permanece visible (vs. 1 de entrada y 1 de salida). */
  hold: 2,
} as const

/**
 * Orquesta los textos a los lados de una pieza central mientras `scope`
 * cruza el viewport (scrub: sigue al scroll en ambos sentidos):
 *   entrada → [data-side="start"] llegan desde la izquierda y luego
 *   [data-side="end"] desde la derecha (convergen hacia el centro);
 *   pausa visible → salida en el mismo orden, alejándose del centro.
 * Solo opacity/transform: el texto sigue en el árbol accesible.
 * Desactivado (reduced-motion): los textos quedan fijos y visibles.
 */
export const useSideReveal = (scope: RefObject<HTMLElement | null>, enabled: boolean): void => {
  useGSAP(
    () => {
      const root = scope.current
      if (!enabled || !root) return

      const start = root.querySelectorAll<HTMLElement>('[data-side="start"]')
      const end = root.querySelectorAll<HTMLElement>('[data-side="end"]')
      const { shift, stagger, hold } = SIDE_REVEAL
      const away = (x: number) => ({ x, opacity: 0, duration: 1, stagger, ease: 'power2.out' })

      gsap
        .timeline({
          scrollTrigger: { trigger: root, start: 'top 85%', end: 'bottom 15%', scrub: true },
        })
        .from(start, away(-shift))
        .from(end, away(shift), '<0.3')
        .to({}, { duration: hold })
        .to(start, { ...away(-shift), ease: 'power2.in' })
        .to(end, { ...away(shift), ease: 'power2.in' }, '<0.3')
    },
    { scope, dependencies: [enabled], revertOnUpdate: true },
  )
}
