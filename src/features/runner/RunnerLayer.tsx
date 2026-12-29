import { Suspense, lazy, useState } from 'react'
import { cx } from '@/lib/cx'
import { useGpuTier } from '@/features/hero3d/useGpuTier'
import { dprForGpu } from '@/features/hero3d/quality'
import { useAfterLoad } from '@/hooks/useAfterLoad'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { supportsWebGL } from '@/lib/webgl'

// Chunk propio (vendor-three): three no entra en el bundle inicial.
const RunnerCanvas = lazy(() => import('./RunnerCanvas'))

/**
 * Capa fija de toda la página con el personaje 3D (burbuja que camina tras
 * el cursor en el hero y salta con un clic; en Nuestro método flota en
 * gravedad cero). Fija para poder pasar de una sección a otra; se ata a la
 * sección donde está (ver stage.ts). En el hero va encima del fondo de líneas
 * y debajo del titular; flotando sube por encima del contenido, bajo el
 * header (z-40).
 * Decorativa: aria-hidden y sin eventos propios (no tapa clics).
 * - Se monta tras el load (no compite con el LCP: el titular es texto).
 * - Sin WebGL o GPU sin capacidad: no aparece.
 * - Reduced-motion: pose fija.
 */
export function RunnerLayer() {
  const reducedMotion = usePrefersReducedMotion()
  const canTry = useAfterLoad() && supportsWebGL()
  const gpu = useGpuTier(canTry)
  const dpr = canTry && gpu ? dprForGpu(gpu) : null
  const [lifted, setLifted] = useState(false)

  return (
    <div
      aria-hidden="true"
      data-testid="runner-layer"
      data-lifted={lifted}
      className={cx('pointer-events-none fixed inset-x-0 top-0 h-lvh', lifted ? 'z-30' : '-z-10')}
    >
      {dpr && (
        <Suspense fallback={null}>
          <RunnerCanvas dpr={dpr} animated={!reducedMotion} onLift={setLifted} />
        </Suspense>
      )}
    </div>
  )
}
