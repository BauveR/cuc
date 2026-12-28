import { useEffect, useRef, type RefObject } from 'react'
import { ScrollTrigger } from '@/lib/gsap'

/**
 * Progreso (0..1) de `track` en el mismo tramo que tenía el vídeo: desde que
 * la escena ASOMA por abajo hasta que se suelta. Cada cambio llama a `onChange`
 * (pedir un fotograma); el valor se lee del ref en el bucle de render.
 */
export const DAVID_RANGE = { start: 'top bottom', end: 'bottom bottom' } as const

export const useScrollProgress = (track: RefObject<HTMLElement | null>, onChange: () => void): RefObject<number> => {
  const progress = useRef(0)
  useEffect(() => {
    const trigger = track.current
    if (!trigger) return
    const st = ScrollTrigger.create({
      trigger,
      ...DAVID_RANGE,
      onUpdate: ({ progress: p }) => {
        progress.current = p
        onChange()
      },
    })
    progress.current = st.progress
    onChange()
    return () => st.kill()
  }, [track, onChange])
  return progress
}
