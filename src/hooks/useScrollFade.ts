import type { RefObject } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'

export const SCROLL_FADE = {
  /** Recorrido del fundido, en fracción del alto de ventana. */
  distance: 0.3,
  /** Cuánto sube el bloque además del scroll (px): sensación de salida. */
  lift: 48,
} as const

/**
 * Funde y eleva `target` mientras su sección empieza a salir por arriba
 * ("top top" → +30 % de ventana). Para textos sobre un fondo fijo (scrim):
 * desaparecen antes de salir de la zona oscura → nunca quedan sin contraste.
 * - Solo opacity/transform (GPU). NO visibility: sigue en el árbol accesible.
 * - scrub: true → sin inercia propia; Lenis ya suaviza.
 * - Desactivado (reduced-motion): el texto se desplaza con la página, sin más.
 */
export const useScrollFade = (target: RefObject<HTMLElement | null>, enabled: boolean): void => {
  useGSAP(
    () => {
      const el = target.current
      const trigger = el?.closest('section')
      if (!enabled || !el || !trigger) return

      gsap.to(el, {
        opacity: 0,
        y: -SCROLL_FADE.lift,
        ease: 'none',
        scrollTrigger: {
          trigger,
          start: 'top top',
          end: () => `+=${window.innerHeight * SCROLL_FADE.distance}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      })
    },
    { dependencies: [enabled], revertOnUpdate: true },
  )
}
