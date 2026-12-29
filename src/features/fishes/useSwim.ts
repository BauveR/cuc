import type { RefObject } from 'react'
import { ScrollTrigger, gsap, useGSAP } from '@/lib/gsap'
import { FISHES } from './fishes.config'
import { fishPose } from './swim'

/** Contenedor que marca el recorrido (la escena sticky de la sección). */
export const TRACK_SELECTOR = '[data-fish-track]'

/**
 * Coloca los peces [data-fish] de `scope` en su pose para el progreso del
 * scroll por su recorrido ([data-fish-track]). Solo transform: compuesto en
 * GPU, sin layout.
 * Sin animación (reduced-motion): pose inicial, recolocada al redimensionar.
 */
export const useSwim = (scope: RefObject<HTMLElement | null>, animated: boolean): void => {
  useGSAP(
    () => {
      const frame = scope.current
      if (!frame) return
      const fishes = [...frame.querySelectorAll<HTMLElement>('[data-fish]')]
      const place = (p: number) => {
        const side = frame.offsetWidth
        fishes.forEach((el, i) => {
          const fish = FISHES[i]
          if (fish) gsap.set(el, { xPercent: -50, yPercent: -50, ...fishPose(fish, i, p, side) })
        })
      }
      let progress = 0
      place(progress)
      const onResize = () => place(progress)
      window.addEventListener('resize', onResize)
      if (animated) {
        const trigger = frame.closest<HTMLElement>(TRACK_SELECTOR) ?? frame
        // Escena fija (recorrido más alto que la pantalla): mientras está fija.
        // Si no (móvil, tablet): mientras la sección cruza la pantalla.
        const pinned = () => trigger.offsetHeight > window.innerHeight * 1.5
        ScrollTrigger.create({
          trigger,
          start: () => (pinned() ? 'top top' : 'top bottom'),
          end: () => (pinned() ? 'bottom bottom' : 'bottom top'),
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progress = self.progress
            place(progress)
          },
        })
      }
      return () => window.removeEventListener('resize', onResize)
    },
    { scope, dependencies: [animated], revertOnUpdate: true },
  )
}
