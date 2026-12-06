import type { RefObject } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'

export const LAYER_SELECTOR = '[data-parallax-depth]'
/** Contenedor opcional que marca el recorrido (p. ej. una escena sticky). */
export const TRACK_SELECTOR = '[data-parallax-track]'

/**
 * Desplaza cada capa [data-parallax-depth] dentro de `scope` en vertical,
 * de +depth % a −depth % de su alto, mientras `scope` cruza el viewport
 * (de "top bottom" a "bottom top"). En el centro del recorrido las capas
 * coinciden: la foto se ve tal cual.
 * - scrub: true → sin inercia propia; Lenis ya suaviza el scroll.
 * - Solo transform (yPercent): compuesto en GPU, sin layout.
 * - Si la imagen vive en una escena fija (sticky), el recorrido es el de su
 *   contenedor [data-parallax-track]: las capas siguen moviéndose mientras
 *   la imagen está quieta en pantalla.
 * - Desactivado (reduced-motion): no crea nada y las capas quedan alineadas.
 */
export const useParallax = (scope: RefObject<HTMLElement | null>, enabled: boolean): void => {
  useGSAP(
    () => {
      const frame = scope.current
      if (!enabled || !frame) return
      const trigger = frame.closest<HTMLElement>(TRACK_SELECTOR) ?? frame

      for (const layer of frame.querySelectorAll<HTMLElement>(LAYER_SELECTOR)) {
        const depth = Number(layer.dataset['parallaxDepth'])
        gsap.fromTo(
          layer,
          { yPercent: depth },
          {
            yPercent: -depth,
            ease: 'none',
            scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      }
    },
    { scope, dependencies: [enabled], revertOnUpdate: true },
  )
}
