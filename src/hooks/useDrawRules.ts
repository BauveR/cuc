import type { RefObject } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'
import { REVEAL } from '@/components/RevealText/RevealText'

export const RULE_SELECTOR = '[data-rule]'

/**
 * "Dibuja" cada filete [data-rule] dentro de `scope` de izquierda a derecha
 * (scaleX 0 → 1) cuando entra en viewport, con el mismo ritmo que RevealText.
 * Una sola vez (once): es una entrada, no un efecto ligado al scroll.
 * Desactivado (reduced-motion): los filetes quedan dibujados.
 */
export const useDrawRules = (scope: RefObject<HTMLElement | null>, enabled: boolean): void => {
  useGSAP(
    () => {
      const root = scope.current
      if (!enabled || !root) return

      for (const rule of root.querySelectorAll<HTMLElement>(RULE_SELECTOR)) {
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            transformOrigin: 'left center',
            duration: REVEAL.duration * 1.4,
            ease: REVEAL.ease,
            scrollTrigger: { trigger: rule, start: REVEAL.start, once: true },
          },
        )
      }
    },
    { scope, dependencies: [enabled], revertOnUpdate: true },
  )
}
