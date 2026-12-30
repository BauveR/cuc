import type { RefObject } from 'react'
import { ScrollTrigger, gsap, useGSAP } from '@/lib/gsap'
import { REVEAL } from '@/components/RevealText/RevealText'

/** Elementos que entran al llegar a la vista (antetítulos, entradillas, tarjetas…). */
export const ENTER_SELECTOR = '[data-entrance]'

/**
 * Coreografía común de entrada: mismo punto de disparo, curva y duración que
 * los títulos (RevealText), así antetítulo → título por líneas → entradilla →
 * tarjetas se leen como una sola secuencia. Sube `y` px y aparece.
 */
export const ENTER = {
  y: 32,
  duration: REVEAL.duration,
  /** Entre elementos que entran a la vez (en orden del documento). */
  stagger: 0.09,
  ease: REVEAL.ease,
  start: REVEAL.start,
} as const

/**
 * Una sola pasada para toda la página: agrupa los [data-entrance] que llegan a la
 * vez (ScrollTrigger.batch) y los hace entrar en cascada, una vez. Solo
 * opacity/transform: siguen en el árbol accesible. Con reduced-motion no hace
 * nada (todo visible desde el principio). Las escenas fijas tienen su propia
 * animación ligada al scroll y no usan [data-entrance].
 */
export const useEntrances = (scope: RefObject<HTMLElement | null>): void => {
  useGSAP(
    () => {
      const root = scope.current
      if (!root) return
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const items = gsap.utils.toArray<HTMLElement>(ENTER_SELECTOR, root)
        if (items.length === 0) return
        gsap.set(items, { opacity: 0, y: ENTER.y })
        ScrollTrigger.batch(items, {
          start: ENTER.start,
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { opacity: 1, y: 0, duration: ENTER.duration, ease: ENTER.ease, stagger: ENTER.stagger, overwrite: true }),
        })
      })
    },
    { scope },
  )
}
