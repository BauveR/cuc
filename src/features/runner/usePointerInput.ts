import { useEffect, useMemo, type RefObject } from 'react'

/** Estado del puntero que lee RunnerRig en cada frame (mutable: sin renders). */
export interface RunnerInput {
  /** Coordenadas normalizadas (−1…1) del lienzo; null = sin puntero aún. */
  pointer: { x: number; y: number } | null
}

/**
 * El personaje sigue al cursor (o al toque, en móvil) dentro de sus
 * secciones (`zones`). Escucha en window (el lienzo no recibe eventos: el
 * texto y los CTA siguen siendo clicables); las coordenadas son relativas al
 * lienzo (`stage`). Pasivo: nunca bloquea el scroll.
 */
export const usePointerInput = (
  stage: RefObject<HTMLElement | null>,
  zones: readonly RefObject<HTMLElement | null>[],
  enabled: boolean,
): RunnerInput => {
  const input = useMemo<RunnerInput>(() => ({ pointer: null }), [])

  useEffect(() => {
    if (!enabled) return
    const locate = (e: PointerEvent) => {
      const rect = stage.current?.getBoundingClientRect()
      if (!rect || rect.width === 0) return
      const boxes = zones.flatMap((z) => (z.current ? [z.current.getBoundingClientRect()] : []))
      const inside = (boxes.length ? boxes : [rect]).some((b) => e.clientY >= b.top && e.clientY <= b.bottom)
      if (!inside) return
      input.pointer = {
        x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
        y: -((e.clientY - rect.top) / rect.height) * 2 + 1,
      }
    }
    const options = { passive: true }
    window.addEventListener('pointermove', locate, options)
    window.addEventListener('pointerdown', locate, options)
    return () => {
      window.removeEventListener('pointermove', locate)
      window.removeEventListener('pointerdown', locate)
    }
  }, [stage, zones, enabled, input])

  return input
}
