import { Suspense, lazy } from 'react'
import { useGpuTier } from '@/features/hero3d/useGpuTier'
import { dprForGpu } from '@/features/hero3d/quality'
import { useAfterLoad } from '@/hooks/useAfterLoad'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { supportsWebGL } from '@/lib/webgl'

// Chunk propio (vendor-three): three no entra en el bundle inicial.
const RunnerCanvas = lazy(() => import('./RunnerCanvas'))

/**
 * Capa fija de toda la página con el personaje 3D (gominola que corre tras
 * el cursor y salta con un clic). Fija para poder pasar de una sección a
 * otra; su suelo se ata a la sección donde está (ver stage.ts). Va encima
 * del fondo de líneas y debajo del contenido. Decorativa: aria-hidden y sin
 * eventos propios.
 * - Se monta tras el load (no compite con el LCP: el titular es texto).
 * - Sin WebGL o GPU sin capacidad: no aparece.
 * - Reduced-motion: pose fija.
 */
export function RunnerLayer() {
  const reducedMotion = usePrefersReducedMotion()
  const canTry = useAfterLoad() && supportsWebGL()
  const gpu = useGpuTier(canTry)
  const dpr = canTry && gpu ? dprForGpu(gpu) : null

  return (
    <div
      aria-hidden="true"
      data-testid="runner-layer"
      className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh"
    >
      {dpr && (
        <Suspense fallback={null}>
          <RunnerCanvas dpr={dpr} animated={!reducedMotion} />
        </Suspense>
      )}
    </div>
  )
}
