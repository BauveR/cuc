import type { RefObject } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'

export const SEQUENCE_QUERIES = {
  /** Pantalla ancha: las tarjetas se ACUMULAN a los lados del vídeo. */
  wide: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  /** Móvil/tablet: comparten hueco abajo y se RELEVAN una a una. */
  narrow: '(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)',
} as const

export const SEQUENCE = {
  /** Subida (px) al entrar: gesto corto, minimal. */
  rise: 24,
  /** Separación entre entradas (unidades de la línea). */
  gap: 1,
  /** Duración de cada entrada/salida. */
  fade: 0.4,
  /** Tiempo que queda todo visible antes de soltar la escena. */
  hold: 1.5,
} as const

const hidden = { opacity: 0, y: SEQUENCE.rise }
const shown = { opacity: 1, y: 0, duration: SEQUENCE.fade, ease: 'power2.out' }

/**
 * Tarjetas [data-glass] sobre el vídeo de scrub: aparecen en orden mientras
 * la escena está fija, ligadas al scroll de su pista ([data-scrub-track]).
 * Arranca al llegar la escena a media pantalla y acaba al soltarse.
 * Solo opacity/transform: siguen en el árbol accesible. Sin animación con
 * reduced-motion (todo visible).
 */
export const useGlassSequence = (scope: RefObject<HTMLElement | null>): void => {
  useGSAP(
    () => {
      const root = scope.current
      if (!root) return
      const items = gsap.utils.toArray<HTMLElement>('[data-glass]', root)
      if (items.length === 0) return
      const trigger = root.closest<HTMLElement>('[data-scrub-track]') ?? root
      const timeline = () =>
        gsap.timeline({ scrollTrigger: { trigger, start: 'top center', end: 'bottom bottom', scrub: true } })
      const leave = { opacity: 0, y: -SEQUENCE.rise, duration: SEQUENCE.fade, ease: 'power2.in' }

      const mm = gsap.matchMedia()
      mm.add(SEQUENCE_QUERIES.wide, () => {
        const tl = timeline()
        items.forEach((el, i) => tl.fromTo(el, hidden, shown, i * SEQUENCE.gap))
        tl.to({}, { duration: SEQUENCE.hold })
      })
      mm.add(SEQUENCE_QUERIES.narrow, () => {
        const tl = timeline()
        items.forEach((el, i) => {
          const prev = items[i - 1]
          if (prev) tl.to(prev, leave, `+=${SEQUENCE.gap}`)
          tl.fromTo(el, hidden, shown, prev ? `<${SEQUENCE.fade / 2}` : 0)
        })
        tl.to({}, { duration: SEQUENCE.hold })
      })
    },
    { scope },
  )
}
