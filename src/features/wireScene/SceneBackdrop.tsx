import { Suspense, lazy, useRef } from 'react'
import { useGpuTier } from '@/features/hero3d/useGpuTier'
import { dprForGpu } from '@/features/hero3d/quality'
import { useAfterLoad } from '@/hooks/useAfterLoad'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { supportsWebGL } from '@/lib/webgl'
import { useNightCurtain } from './useNightCurtain'
import { useNightZones } from './useNightZones'

// Chunk propio (vendor-three): three no entra en el bundle inicial.
const WireCanvas = lazy(() => import('./WireCanvas'))

/**
 * Fondo fijo de toda la página: papel + escena de líneas en tinta que avanza
 * con el scroll. Sustituye al vídeo + modelo 3D del hero (rama de prueba).
 * - Se monta tras el load (no compite con el LCP: el titular es texto).
 * - Sin WebGL o GPU sin capacidad: solo papel (la escena es decorativa).
 * - Reduced-motion: fotograma fijo, sin avance.
 * - En las secciones tone="night" el papel pasa a azul noche (también sin WebGL);
 *   al salir, el papel sube con un borde en degradado (useNightCurtain).
 */
export function SceneBackdrop() {
  const reducedMotion = usePrefersReducedMotion()
  useNightZones()
  const curtainRef = useRef<HTMLDivElement>(null)
  useNightCurtain(curtainRef)
  const canTry = useAfterLoad() && supportsWebGL()
  const gpu = useGpuTier(canTry)
  const dpr = canTry && gpu ? dprForGpu(gpu) : null

  return (
    <div
      aria-hidden="true"
      data-testid="scene-backdrop"
      className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh bg-paper transition-colors duration-700 night:bg-night"
    >
      {/* Cortinilla de papel al salir de la noche: bajo las líneas (el lienzo va después). */}
      <div ref={curtainRef} className="absolute inset-0 bg-paper [mask-image:linear-gradient(transparent,transparent)]" />
      {dpr && (
        <Suspense fallback={null}>
          <WireCanvas dpr={dpr} animated={!reducedMotion} />
        </Suspense>
      )}
    </div>
  )
}
