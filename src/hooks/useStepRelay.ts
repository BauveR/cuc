import type { RefObject } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'

/** Solo con pantalla ancha (hay escena fija) y sin reduced-motion. */
export const RELAY_QUERY = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'

export const RELAY = {
  /** Desplazamiento lateral (px) al entrar/salir: gesto corto, minimal. */
  shift: 32,
  /** Tiempo visible de cada paso antes del relevo (unidades de la línea). */
  hold: 0.6,
  /** Duración de salida/entrada; la entrada empieza a mitad de la salida. */
  fade: 0.3,
} as const

/** Los de la izquierda salen/entran por la izquierda; los de la derecha, por la derecha. */
const side = (_: number, el: HTMLElement): number => (el.dataset['side'] === 'start' ? -RELAY.shift : RELAY.shift)

/**
 * Relevo de pasos [data-step="0..n"] alrededor de una pieza fija (sticky),
 * ligado al scroll de `track` (de "top bottom" a "bottom bottom"):
 *   paso 0 entra mientras la escena llega → cada paso se mantiene, sale
 *   alejándose del centro y el siguiente entra hacia él → el último se queda.
 * Varios elementos pueden compartir paso (p. ej. titular a un lado y
 * entradilla al otro). Solo opacity/transform: siguen en el árbol accesible.
 */
export const useStepRelay = (track: RefObject<HTMLElement | null>): void => {
  useGSAP(
    () => {
      const root = track.current
      if (!root) return
      const mm = gsap.matchMedia()
      mm.add(RELAY_QUERY, () => {
        const steps = new Map<string, HTMLElement[]>()
        for (const el of root.querySelectorAll<HTMLElement>('[data-step]')) {
          const key = el.dataset['step'] ?? ''
          steps.set(key, [...(steps.get(key) ?? []), el])
        }
        const ordered = [...steps.entries()].sort(([a], [b]) => Number(a) - Number(b)).map(([, els]) => els)
        const [first, ...rest] = ordered
        if (!first) return

        const hidden = { opacity: 0, x: side }
        const shown = { opacity: 1, x: 0, duration: RELAY.fade, ease: 'power2.out' }
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom bottom', scrub: true },
        })
        tl.fromTo(first, hidden, { ...shown, duration: 1 })
        let prev = first
        for (const next of rest) {
          tl.to(prev, { ...hidden, duration: RELAY.fade, ease: 'power2.in' }, `+=${RELAY.hold}`)
          tl.fromTo(next, hidden, shown, `<${RELAY.fade / 2}`)
          prev = next
        }
        tl.to({}, { duration: RELAY.hold }) // el último paso se queda hasta soltar la escena
      })
    },
    { scope: track },
  )
}
