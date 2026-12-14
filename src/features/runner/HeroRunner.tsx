import { Suspense, lazy } from 'react'
import { useGpuTier } from '@/features/hero3d/useGpuTier'
import { dprForGpu } from '@/features/hero3d/quality'
import { useAfterLoad } from '@/hooks/useAfterLoad'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { supportsWebGL } from '@/lib/webgl'

// Chunk propio (vendor-three): three no entra en el bundle inicial.
const RunnerCanvas = lazy(() => import('./RunnerCanvas'))

/**
 * Personaje 3D tipo videojuego del hero (gominola que corre tras el cursor
 * y salta con un clic). Decorativo: aria-hidden y sin eventos propios.
 * - Se monta tras el load (no compite con el LCP: el titular es texto).
 * - Sin WebGL o GPU sin capacidad: no aparece.
 * - Reduced-motion: pose fija.
 */
export function HeroRunner() {
  const reducedMotion = usePrefersReducedMotion()
  const canTry = useAfterLoad() && supportsWebGL()
  const gpu = useGpuTier(canTry)
  const dpr = canTry && gpu ? dprForGpu(gpu) : null

  return (
    <div aria-hidden="true" data-testid="hero-runner" className="pointer-events-none absolute inset-0 -z-10">
      {dpr && (
        <Suspense fallback={null}>
          <RunnerCanvas dpr={dpr} animated={!reducedMotion} />
        </Suspense>
      )}
    </div>
  )
}
