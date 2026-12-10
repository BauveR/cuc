import { useRef, useState, type ReactNode, type SyntheticEvent } from 'react'
import type { VideoRendition } from '@/features/heroVideo/video.config'
import { useVideoScrub } from '@/features/heroVideo/useVideoScrub'
import { prefersSaveData } from '@/hooks/prefersSaveData'
import { useAfterLoad } from '@/hooks/useAfterLoad'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useNearViewport } from '@/hooks/useNearViewport'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { cx } from '@/lib/cx'
import { INTEGRATIONS_VIDEO as CONFIG } from './integrations.config'

/** Distancia al viewport a la que se empieza a descargar el vídeo. */
export const PRELOAD_MARGIN = '300% 0px'

/** iOS Safari no sirve fotogramas de un vídeo nunca reproducido: play+pause lo despierta. */
const prime = ({ currentTarget: video }: SyntheticEvent<HTMLVideoElement>): void => {
  video
    .play()
    .then(() => video.pause())
    .catch(() => undefined)
}

/**
 * Tramo del scrub: desde que la escena ASOMA por abajo hasta que se suelta.
 * Así el vídeo se mueve mientras sube (sin una pantalla congelado en el
 * primer fotograma) y sigue mientras está fija.
 */
const RANGE = { start: 'top bottom', end: 'bottom bottom', fps: 30 } as const

/**
 * Vídeo a pantalla completa que avanza con el scroll: escena fija (sticky,
 * 100svh) en una pista de 350svh. Fotograma estático (AVIF/WebP) desde el
 * primer paint; el <video> se monta tras el load y al acercarse (nunca con
 * reduced-motion ni ahorro de datos). Encuadre vertical/horizontal/HD según
 * la ventana. El medio es decorativo (aria-hidden); `children` va encima
 * (contenido real) y puede animarse con la pista [data-scrub-track].
 * Reduced-motion: sin pista larga ni fijado; el contenido fluye (min 100svh).
 */
export function ScrubVideoStage({ children }: { readonly children?: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const portrait = useMediaQuery(CONFIG.portraitQuery)
  const hd = useMediaQuery(CONFIG.hdQuery)
  const reducedMotion = usePrefersReducedMotion()
  // Precarga a 3 pantallas: debe estar listo al ASOMAR (empieza a moverse ya).
  const near = useNearViewport(trackRef, PRELOAD_MARGIN)
  const afterLoad = useAfterLoad()
  const media: VideoRendition = portrait ? CONFIG.portrait : hd ? CONFIG.landscapeHd : CONFIG.landscape
  const animated = !reducedMotion
  const withVideo = animated && !prefersSaveData() && afterLoad && near
  const loaded = loadedSrc === media.src
  useVideoScrub(videoRef, trackRef, withVideo && loaded, RANGE)

  return (
    <div
      ref={trackRef}
      data-scrub-track
      data-testid="scrub-video"
      className={cx('relative bg-surface', animated && 'h-[350svh]')}
    >
      <div className={animated ? 'sticky top-0 h-svh overflow-hidden' : 'relative min-h-svh'}>
        <div aria-hidden="true" data-testid="scrub-media" className="absolute inset-0">
          <picture>
            <source type="image/avif" srcSet={media.poster.avif} />
            <img
              src={media.poster.webp}
              alt=""
              width={media.width}
              height={media.height}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 size-full object-cover"
            />
          </picture>
          {withVideo && (
            <video
              key={media.src}
              ref={videoRef}
              src={media.src}
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              disableRemotePlayback
              tabIndex={-1}
              onLoadedMetadata={prime}
              onLoadedData={() => setLoadedSrc(media.src)}
              data-loaded={loaded}
              className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 data-[loaded=true]:opacity-100"
            />
          )}
        </div>
        {children}
      </div>
    </div>
  )
}
