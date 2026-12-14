import type { RefObject } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'

export const ENTRANCE_QUERY = '(prefers-reduced-motion: no-preference)'

export const ENTRANCE = {
  /** Desplazamiento lateral inicial (% del propio ancho). */
  shift: 18,
  /** Tramo del scroll: desde que asoma hasta que su borde superior llega al 45 %. */
  start: 'top bottom',
  end: 'top 45%',
} as const

/**
 * Cada [data-enter="start|end"] dentro de `scope` entra desde su lado
 * (start → izquierda, end → derecha) y se funde, ligado al scroll (scrub).
 * Solo opacity/transform. El contenedor debe recortar en horizontal
 * (overflow-x-clip) para no crear scroll lateral. Sin animación con
 * reduced-motion: todo visible desde el inicio.
 */
export const useSideEntrance = (scope: RefObject<HTMLElement | null>): void => {
  useGSAP(
    () => {
      const root = scope.current
      if (!root) return
      const mm = gsap.matchMedia()
      mm.add(ENTRANCE_QUERY, () => {
        for (const el of root.querySelectorAll<HTMLElement>('[data-enter]')) {
          const side = el.dataset['enter'] === 'end' ? 1 : -1
          gsap.fromTo(
            el,
            { opacity: 0, xPercent: side * ENTRANCE.shift },
            {
              opacity: 1,
              xPercent: 0,
              ease: 'none',
              scrollTrigger: { trigger: el, start: ENTRANCE.start, end: ENTRANCE.end, scrub: true },
            },
          )
        }
      })
    },
    { scope },
  )
}
