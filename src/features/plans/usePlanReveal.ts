import type { RefObject } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'
import { ENTRANCE_QUERY } from '@/hooks/useSideEntrance'

/**
 * Las tarjetas [data-plan] de `scope` se despliegan al bajar: suben y se
 * funden una tras otra, ligadas al scroll (scrub), mientras la rejilla entra
 * en pantalla. Solo opacity/transform. Con reduced-motion, visibles desde el
 * inicio.
 */
export const usePlanReveal = (scope: RefObject<HTMLElement | null>): void => {
  useGSAP(
    () => {
      const root = scope.current
      if (!root) return
      const mm = gsap.matchMedia()
      mm.add(ENTRANCE_QUERY, () => {
        gsap.fromTo(
          root.querySelectorAll('[data-plan]'),
          { opacity: 0, y: 90 },
          {
            opacity: 1,
            y: 0,
            ease: 'none',
            stagger: 0.35,
            scrollTrigger: { trigger: root, start: 'top 90%', end: 'top 30%', scrub: true },
          },
        )
      })
    },
    { scope },
  )
}
