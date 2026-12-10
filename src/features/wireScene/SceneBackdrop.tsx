import { Suspense, lazy } from 'react'
import { useGpuTier } from '@/features/hero3d/useGpuTier'
import { dprForGpu } from '@/features/hero3d/quality'
import { useAfterLoad } from '@/hooks/useAfterLoad'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { supportsWebGL } from '@/lib/webgl'

// Chunk propio (vendor-three): three no entra en el bundle inicial.
const WireCanvas = lazy(() => import('./WireCanvas'))

/**
 * Fondo fijo de toda la página: papel + escena de líneas en tinta que avanza
 * con el scroll. Sustituye al vídeo + modelo 3D del hero (rama de prueba).
 * - Se monta tras el load (no compite con el LCP: el titular es texto).
 * - Sin WebGL o GPU sin capacidad: solo papel (la escena es decorativa).
 * - Reduced-motion: fotograma fijo, sin avance.
 */
export function SceneBackdrop() {
  const reducedMotion = usePrefersReducedMotion()
  const canTry = useAfterLoad() && supportsWebGL()
  const gpu = useGpuTier(canTry)
  const dpr = canTry && gpu ? dprForGpu(gpu) : null

  return (
    <div
      aria-hidden="true"
      data-testid="scene-backdrop"
      className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh bg-paper"
    >
      {dpr && (
        <Suspense fallback={null}>
          <WireCanvas dpr={dpr} animated={!reducedMotion} />
        </Suspense>
      )}
    </div>
  )
}
