import { useEffect, useMemo, type RefObject } from 'react'

/** Estado del puntero que lee RunnerRig en cada frame (mutable: sin renders). */
export interface RunnerInput {
  /** Coordenadas normalizadas (−1…1) dentro del lienzo; null = sin puntero aún. */
  pointer: { x: number; y: number } | null
  /** Saltos pedidos desde el último frame. */
  jumps: number
}

/** Elementos con acción propia: un clic en ellos no hace saltar al personaje. */
const INTERACTIVE = 'a, button, input, select, textarea, label, [role="button"], [tabindex]:not([tabindex="-1"])'

/**
 * El personaje persigue el cursor en horizontal y salta con un clic/toque
 * dentro del hero. Escucha en window (el lienzo no recibe eventos: el texto
 * y los CTA siguen siendo clicables) y solo cuenta lo que cae dentro de
 * `area`. Pasivo: nunca bloquea el scroll.
 */
export const usePointerInput = (area: RefObject<HTMLElement | null>, enabled: boolean): RunnerInput => {
  const input = useMemo<RunnerInput>(() => ({ pointer: null, jumps: 0 }), [])

  useEffect(() => {
    if (!enabled) return
    const locate = (e: PointerEvent): boolean => {
      const rect = area.current?.getBoundingClientRect()
      if (!rect || rect.width === 0 || e.clientY < rect.top || e.clientY > rect.bottom) return false
      input.pointer = {
        x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
        y: -((e.clientY - rect.top) / rect.height) * 2 + 1,
      }
      return true
    }
    const onDown = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null
      if (locate(e) && !target?.closest(INTERACTIVE)) input.jumps += 1
    }
    const options = { passive: true }
    window.addEventListener('pointermove', locate, options)
    window.addEventListener('pointerdown', onDown, options)
    return () => {
      window.removeEventListener('pointermove', locate)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [area, enabled, input])

  return input
}
