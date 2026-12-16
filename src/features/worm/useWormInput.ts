import { useEffect, useMemo, type RefObject } from 'react'

/** Estado del cursor que lee la lombriz en cada frame (mutable: sin renders). */
export interface WormInput {
  /** NDC (−1…1) sobre el lienzo; null = fuera de él (y sin arrastrar). */
  pointer: { x: number; y: number } | null
  /** Botón pulsado sobre la lombriz (solo ratón/lápiz: en táctil, el dedo hace scroll). */
  pressed: boolean
  /** El cursor está sobre la lombriz (lo escribe el controlador). */
  hovering: boolean
}

/**
 * Cursor sobre la capa de la lombriz. Escucha en window (el lienzo no recibe
 * eventos: el texto de encima sigue siendo seleccionable y clicable). Al
 * pulsar sobre la lombriz evita la selección de texto (preventDefault solo
 * en ese caso). Mientras se arrastra, sigue al cursor aunque salga del lienzo.
 */
export const useWormInput = (stage: RefObject<HTMLElement | null>, enabled: boolean): WormInput => {
  const input = useMemo<WormInput>(() => ({ pointer: null, pressed: false, hovering: false }), [])

  useEffect(() => {
    if (!enabled) return
    const locate = (e: PointerEvent) => {
      const r = stage.current?.getBoundingClientRect()
      if (!r || r.width === 0) return
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
      input.pointer =
        inside || input.pressed
          ? { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }
          : null
    }
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.button !== 0) return
      locate(e)
      if (!input.hovering) return
      input.pressed = true
      e.preventDefault()
    }
    const up = () => {
      input.pressed = false
    }
    window.addEventListener('pointermove', locate, { passive: true })
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    window.addEventListener('blur', up)
    return () => {
      window.removeEventListener('pointermove', locate)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      window.removeEventListener('blur', up)
      Object.assign(input, { pointer: null, pressed: false, hovering: false })
    }
  }, [stage, enabled, input])

  return input
}
