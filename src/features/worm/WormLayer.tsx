import { Suspense, lazy } from 'react'
import { useGpuTier } from '@/features/hero3d/useGpuTier'
import { dprForGpu } from '@/features/hero3d/quality'
import { useAfterLoad } from '@/hooks/useAfterLoad'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { cx } from '@/lib/cx'
import { supportsWebGL } from '@/lib/webgl'

// Chunk propio (vendor-three ya compartido con el corredor).
const WormCanvas = lazy(() => import('./WormCanvas'))
const MAX_DPR = 1.5

/**
 * Capa de fondo con el bowl de cristal y las gominolas (lombriz y corazones)
 * que caen una por paso (detrás del texto, sin eventos, decorativa). Se monta tras el load; sin WebGL o GPU sin
 * capacidad, no aparece. La parte de arriba se funde (máscara) para que
 * al caer no se vea el borde del lienzo.
 */
interface WormLayerProps {
  readonly className?: string
  /** Cuántas formas deben haber caído al bowl (una por paso leído). */
  readonly drops: number
}

export function WormLayer({ className, drops }: WormLayerProps) {
  const reducedMotion = usePrefersReducedMotion()
  const canTry = useAfterLoad() && supportsWebGL()
  const gpu = useGpuTier(canTry)
  const tier = canTry && gpu ? dprForGpu(gpu) : null
  // La gelatina es cara de pintar (refracción por píxel): como mucho 1.5× en pantallas densas.
  const dpr = tier && ([tier[0], Math.min(tier[1], MAX_DPR)] as const)

  return (
    <div
      aria-hidden="true"
      data-testid="worm-layer"
      className={cx('pointer-events-none [mask-image:linear-gradient(to_bottom,transparent,black_15%)]', className)}
    >
      {dpr && (
        <Suspense fallback={null}>
          <WormCanvas dpr={dpr} animated={!reducedMotion} drops={reducedMotion ? 5 : drops} />
        </Suspense>
      )}
    </div>
  )
}
