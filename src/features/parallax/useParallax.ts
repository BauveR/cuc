import type { RefObject } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'

export const LAYER_SELECTOR = '[data-parallax-depth]'

/**
 * Desplaza cada capa [data-parallax-depth] dentro de `scope` en vertical,
 * de +depth % a −depth % de su alto, mientras `scope` cruza el viewport
 * (de "top bottom" a "bottom top"). En el centro del recorrido las capas
 * coinciden: la foto se ve tal cual.
 * - scrub: true → sin inercia propia; Lenis ya suaviza el scroll.
 * - Solo transform (yPercent): compuesto en GPU, sin layout.
 * - Desactivado (reduced-motion): no crea nada y las capas quedan alineadas.
 */
export const useParallax = (scope: RefObject<HTMLElement | null>, enabled: boolean): void => {
  useGSAP(
    () => {
      const frame = scope.current
      if (!enabled || !frame) return

      for (const layer of frame.querySelectorAll<HTMLElement>(LAYER_SELECTOR)) {
        const depth = Number(layer.dataset['parallaxDepth'])
        gsap.fromTo(
          layer,
          { yPercent: depth },
          {
            yPercent: -depth,
            ease: 'none',
            scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      }
    },
    { scope, dependencies: [enabled], revertOnUpdate: true },
  )
}
