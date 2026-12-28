import { Suspense, type RefObject } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveQuality } from '@/features/hero3d/AdaptiveQuality'
import { PERFORMANCE_MIN, type DprRange } from '@/features/hero3d/quality'
import { usePageVisible } from '@/hooks/usePageVisible'
import { DavidStage } from './DavidStage'

interface DavidCanvasProps {
  readonly dpr: DprRange
  readonly track: RefObject<HTMLElement | null>
  readonly onReady: () => void
  readonly effects: boolean
}

/**
 * Lienzo de las escenas del David (chunk diferido: React.lazy + vendor-three).
 * frameloop "demand": solo dibuja cuando cambia el scroll; pestaña oculta → nada.
 * `flat` (sin tone mapping) y sombras: como el render de referencia.
 */
export default function DavidCanvas({ dpr, track, onReady, effects }: DavidCanvasProps) {
  const visible = usePageVisible()
  return (
    <Canvas
      frameloop={visible ? 'demand' : 'never'}
      dpr={[dpr[0], dpr[1]]}
      performance={{ min: PERFORMANCE_MIN }}
      shadows
      flat
      gl={{ antialias: true }}
      className="pointer-events-none"
    >
      <AdaptiveQuality dpr={dpr} />
      <Suspense fallback={null}>
        <DavidStage track={track} onReady={onReady} effects={effects} />
      </Suspense>
    </Canvas>
  )
}
