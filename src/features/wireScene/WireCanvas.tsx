import { useEffect } from 'react'
import { Canvas, invalidate } from '@react-three/fiber'
import { AdaptiveQuality } from '@/features/hero3d/AdaptiveQuality'
import { PERFORMANCE_MIN, type DprRange } from '@/features/hero3d/quality'
import { useScrollProgress } from '@/features/hero3d/useScrollProgress'
import { usePageVisible } from '@/hooks/usePageVisible'
import { WIRE } from './wire.config'
import { WireWorld } from './WireWorld'

interface WireCanvasProps {
  readonly dpr: DprRange
  /** false con reduced-motion: un fotograma fijo, sin avance con el scroll. */
  readonly animated: boolean
}

/**
 * Canvas de la escena de líneas. Chunk diferido (React.lazy + vendor-three).
 * Decorativo y sin interacción. Fondo transparente: debajo está el papel.
 * Pestaña oculta → frameloop "never" (0 frames); al volver, un repintado.
 */
export default function WireCanvas({ dpr, animated }: WireCanvasProps) {
  useScrollProgress(animated)
  const visible = usePageVisible()
  const { fov, near, far, y } = WIRE.camera

  useEffect(() => {
    if (visible) invalidate()
  }, [visible])

  return (
    <Canvas
      frameloop={visible ? 'demand' : 'never'}
      dpr={[dpr[0], dpr[1]]}
      performance={{ min: PERFORMANCE_MIN }}
      camera={{ fov, near, far, position: [0, y, WIRE.travel.from] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      className="pointer-events-none"
    >
      <AdaptiveQuality dpr={dpr} />
      <WireWorld />
    </Canvas>
  )
}
