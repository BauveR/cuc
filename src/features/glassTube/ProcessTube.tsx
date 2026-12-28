import { Suspense, lazy, type RefObject } from 'react'
import { cx } from '@/lib/cx'
import { useGpuTier } from '@/features/hero3d/useGpuTier'
import { dprForGpu } from '@/features/hero3d/quality'
import { useAfterLoad } from '@/hooks/useAfterLoad'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { supportsWebGL } from '@/lib/webgl'

// Chunk propio (vendor-three): three no entra en el bundle inicial.
const TubeCanvas = lazy(() => import('./TubeCanvas'))

interface ProcessTubeProps {
  /** Lista de pasos: su paso por la pantalla hace girar el tubo. */
  readonly trigger: RefObject<HTMLElement | null>
  readonly className?: string
}

/**
 * Monograma de cristal con neón que gira con el scroll (columna fija de
 * «Cómo trabajamos»). Decorativo: aria-hidden y sin eventos.
 * - Se monta tras el load; sin WebGL o con GPU sin capacidad, no aparece
 *   (el hueco conserva su proporción para que nada salte).
 * - Reduced-motion: quieto en su giro de reposo.
 * - La luz del neón se derrama sobre el papel: charco difuso detrás y halo que
 *   sigue la silueta al girar (drop-shadow del lienzo).
 */
export function ProcessTube({ trigger, className }: ProcessTubeProps) {
  const reducedMotion = usePrefersReducedMotion()
  const canTry = useAfterLoad() && supportsWebGL()
  const gpu = useGpuTier(canTry)
  const dpr = canTry && gpu ? dprForGpu(gpu) : null

  return (
    <div aria-hidden="true" data-testid="process-tube" className={cx('pointer-events-none relative', className)}>
      {dpr && (
        <>
          {/* Charco de luz azul sobre el papel, detrás del tubo. */}
          <span className="absolute -inset-x-[60%] inset-y-[5%] rounded-full bg-[radial-gradient(closest-side,rgb(46_166_255/0.22),transparent)] blur-2xl" />
          {/* El halo sigue la silueta del tubo mientras gira. */}
          <div className="relative size-full [filter:drop-shadow(0_0_6px_rgb(46_166_255/0.55))_drop-shadow(0_0_22px_rgb(46_166_255/0.35))]">
            <Suspense fallback={null}>
              <TubeCanvas dpr={dpr} animated={!reducedMotion} trigger={trigger} />
            </Suspense>
          </div>
        </>
      )}
    </div>
  )
}
