import { useEffect, type RefObject } from 'react'
import { ScrollTrigger, gsap } from '@/lib/gsap'

/** Por debajo de medio fotograma no merece la pena otro seek. */
const minStep = (fps: number): number => 1 / (2 * fps)

/** Tramo de scroll en el que avanza el vídeo (sintaxis de ScrollTrigger). */
export interface ScrubRange {
  readonly start: string
  readonly end: string
  /** fps del vídeo: fija el paso mínimo de seek (medio fotograma). Por defecto 30. */
  readonly fps?: number
}

/** Por defecto: el hero saliendo de pantalla. */
const HERO_RANGE: ScrubRange = { start: 'top top', end: 'bottom top' }

/**
 * Sincroniza currentTime del vídeo con el scroll mientras `trigger` (id de
 * elemento o ref) recorre `range`.
 * - ScrollTrigger solo guarda el progreso objetivo (Lenis ya suaviza).
 * - El seek se aplica en el gsap.ticker (el mismo reloj que Lenis), uno por
 *   frame y nunca mientras el anterior sigue en curso (video.seeking):
 *   así no se encolan seeks y el decodificador no se satura.
 */
export const useVideoScrub = (
  videoRef: RefObject<HTMLVideoElement | null>,
  triggerRef: string | RefObject<HTMLElement | null>,
  enabled: boolean,
  { start, end, fps = 30 }: ScrubRange = HERO_RANGE,
): void => {
  useEffect(() => {
    const video = videoRef.current
    const trigger = typeof triggerRef === 'string' ? document.getElementById(triggerRef) : triggerRef.current
    if (!enabled || !video || !trigger) return

    const step = minStep(fps)
    let target = 0
    const st = ScrollTrigger.create({
      trigger,
      start,
      end,
      onUpdate: ({ progress }) => {
        target = progress
      },
    })
    target = st.progress

    const tick = () => {
      const { duration } = video
      if (!Number.isFinite(duration) || duration <= 0 || video.seeking) return
      const time = target * duration
      if (Math.abs(video.currentTime - time) >= step) video.currentTime = time
    }
    gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      st.kill()
    }
  }, [videoRef, triggerRef, enabled, start, end, fps])
}
