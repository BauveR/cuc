import { Suspense, lazy, useCallback, useRef, useState, type ReactNode } from 'react'
import { INTEGRATIONS_VIDEO as POSTERS } from '@/features/scrubVideo/integrations.config'
import { useGpuTier } from '@/features/hero3d/useGpuTier'
import { dprForGpu } from '@/features/hero3d/quality'
import { effectsForGpu } from './effects'
import { prefersSaveData } from '@/hooks/prefersSaveData'
import { useAfterLoad } from '@/hooks/useAfterLoad'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useNearViewport } from '@/hooks/useNearViewport'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { cx } from '@/lib/cx'
import { supportsWebGL } from '@/lib/webgl'

// Chunk propio (vendor-three): three no entra en el bundle inicial.
const DavidCanvas = lazy(() => import('./DavidCanvas'))

/** Distancia al viewport a la que se empiezan a descargar los modelos. */
export const PRELOAD_MARGIN = '300% 0px'

/**
 * Escena 3D a pantalla completa que avanza con el scroll (sustituye al vídeo):
 * escena fija (sticky, 100svh) en una pista de 350svh; oficina → synthwave.
 * - Fotograma estático (AVIF/WebP) desde el primer paint; el lienzo se monta
 *   tras el load y al acercarse, y lo tapa en cuanto dibuja.
 * - Nunca con reduced-motion, ahorro de datos, sin WebGL o con GPU sin capacidad.
 * El medio es decorativo (aria-hidden); `children` va encima (contenido real)
 * y puede animarse con la pista [data-scrub-track].
 * Reduced-motion: sin pista larga ni fijado; el contenido fluye (min 100svh).
 */
export function ScrubSceneStage({ children }: { readonly children?: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  const portrait = useMediaQuery(POSTERS.portraitQuery)
  const hd = useMediaQuery(POSTERS.hdQuery)
  const animated = !usePrefersReducedMotion()
  const near = useNearViewport(trackRef, PRELOAD_MARGIN)
  const afterLoad = useAfterLoad()
  const canTry = animated && !prefersSaveData() && afterLoad && near && supportsWebGL()
  const gpu = useGpuTier(canTry)
  const dpr = canTry && gpu ? dprForGpu(gpu) : null
  const poster = portrait ? POSTERS.portrait : hd ? POSTERS.landscapeHd : POSTERS.landscape

  return (
    <div
      ref={trackRef}
      data-scrub-track
      data-testid="scrub-scene"
      className={cx('relative bg-surface', animated && 'h-[350svh]')}
    >
      <div className={animated ? 'sticky top-0 h-svh overflow-hidden' : 'relative min-h-svh'}>
        <div aria-hidden="true" data-testid="scrub-media" className="absolute inset-0">
          <picture>
            <source type="image/avif" srcSet={poster.poster.avif} />
            <img
              src={poster.poster.webp}
              alt=""
              width={poster.width}
              height={poster.height}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 size-full object-cover"
            />
          </picture>
          {dpr && (
            <div
              data-testid="scrub-canvas"
              data-ready={ready}
              className="absolute inset-0 opacity-0 transition-opacity duration-500 data-[ready=true]:opacity-100"
            >
              <Suspense fallback={null}>
                <DavidCanvas dpr={dpr} track={trackRef} onReady={onReady} effects={effectsForGpu(gpu)} />
              </Suspense>
            </div>
          )}
        </div>
        {children}
      </div>
    </div>
  )
}
