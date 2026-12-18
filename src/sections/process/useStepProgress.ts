import { useState, type RefObject } from 'react'
import { ScrollTrigger, gsap, useGSAP } from '@/lib/gsap'

/** Línea de lectura: un paso está activo mientras cruza este punto de la pantalla. */
export const READ_LINE = 'top 60%'
const READ_END = 'bottom 60%'

interface StepProgressRefs {
  /** La <ol>: cada <li> directo es un paso. */
  readonly list: RefObject<HTMLOListElement | null>
  /** Relleno del raíl (escala en y con el scroll). */
  readonly fill: RefObject<HTMLElement | null>
}

/**
 * Orquesta los pasos con el scroll: cada paso entra (sube y aparece) la
 * primera vez, se activa al cruzar la línea de lectura y el raíl se rellena
 * en proporción. Devuelve el índice activo; con reduced-motion no anima y
 * devuelve null (todos los pasos a la vez, sin atenuar ninguno).
 */
export const useStepProgress = ({ list, fill }: StepProgressRefs, reducedMotion: boolean): number | null => {
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      const steps = Array.from(list.current?.children ?? []) as HTMLElement[]
      if (reducedMotion || steps.length === 0) return
      steps.forEach((step, index) => {
        ScrollTrigger.create({
          trigger: step,
          start: READ_LINE,
          end: READ_END,
          onToggle: ({ isActive }) => isActive && setActive(index),
          // Pasado de largo (scroll rápido, salto con el menú): el contador no se queda atrás.
          onLeave: () => setActive(index),
        })
        gsap.from(step, {
          y: 32,
          opacity: 0, // no autoAlpha: visibility oculta el paso a lectores hasta que entra
          duration: 0.9,
          ease: 'expo.out',
          scrollTrigger: { trigger: step, start: 'top 88%', once: true },
        })
      })
      if (fill.current) {
        gsap.fromTo(
          fill.current,
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: list.current, start: READ_LINE, end: READ_END, scrub: 0.4 } },
        )
      }
    },
    { scope: list, dependencies: [reducedMotion], revertOnUpdate: true },
  )

  return reducedMotion ? null : active
}
