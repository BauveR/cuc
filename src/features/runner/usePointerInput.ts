import { useEffect, useMemo, type RefObject } from 'react'

/** Estado del puntero que lee RunnerRig en cada frame (mutable: sin renders). */
export interface RunnerInput {
  /** Coordenadas normalizadas (−1…1) del lienzo; null = sin puntero aún. */
  pointer: { x: number; y: number } | null
  /** Saltos pedidos desde el último frame. */
  jumps: number
}

/** Elementos con acción propia: un clic en ellos no hace saltar al personaje. */
const INTERACTIVE = 'a, button, input, select, textarea, label, [role="button"], [tabindex]:not([tabindex="-1"])'

/**
 * El personaje persigue el cursor en horizontal y salta con un clic/toque
 * dentro de sus secciones (`zones`). Escucha en window (el lienzo no recibe
 * eventos: el texto y los CTA siguen siendo clicables); las coordenadas son
 * relativas al lienzo (`stage`). Pasivo: nunca bloquea el scroll.
 */
export const usePointerInput = (
  stage: RefObject<HTMLElement | null>,
  zones: readonly RefObject<HTMLElement | null>[],
  enabled: boolean,
): RunnerInput => {
  const input = useMemo<RunnerInput>(() => ({ pointer: null, jumps: 0 }), [])

  useEffect(() => {
    if (!enabled) return
    const locate = (e: PointerEvent): boolean => {
      const rect = stage.current?.getBoundingClientRect()
      if (!rect || rect.width === 0) return false
      const boxes = zones.flatMap((z) => (z.current ? [z.current.getBoundingClientRect()] : []))
      const inside = (boxes.length ? boxes : [rect]).some((b) => e.clientY >= b.top && e.clientY <= b.bottom)
      if (!inside) return false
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
  }, [stage, zones, enabled, input])

  return input
}
