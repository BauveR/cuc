import type { RefObject } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'

export const ENTRANCE_QUERY = '(prefers-reduced-motion: no-preference)'

export const ENTRANCE = {
  /** Desplazamiento lateral inicial (% del propio ancho). */
  shift: 18,
  /** Subida inicial (px) de los que entran desde abajo ("up"). */
  rise: 48,
  /** Tramo del scroll: desde que asoma hasta que su borde superior llega al 45 %. */
  start: 'top bottom',
  end: 'top 45%',
  /** Los "up" (elementos pequeños apilados) completan antes: uno tras otro. */
  endUp: 'top 75%',
} as const

/**
 * Cada [data-enter] dentro de `scope` entra y se funde, ligado al scroll
 * (scrub): "start" desde la izquierda, "end" desde la derecha, "up" desde abajo.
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
          const dir = el.dataset['enter']
          const from = dir === 'up' ? { y: ENTRANCE.rise } : { xPercent: (dir === 'end' ? 1 : -1) * ENTRANCE.shift }
          gsap.fromTo(
            el,
            { opacity: 0, ...from },
            {
              opacity: 1,
              ...(dir === 'up' ? { y: 0 } : { xPercent: 0 }),
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: ENTRANCE.start,
                end: dir === 'up' ? ENTRANCE.endUp : ENTRANCE.end,
                scrub: true,
              },
            },
          )
        }
      })
    },
    { scope },
  )
}
