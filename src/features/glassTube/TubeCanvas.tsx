import { useEffect, useRef, type RefObject } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { AdaptiveQuality } from '@/features/hero3d/AdaptiveQuality'
import { PERFORMANCE_MIN, type DprRange } from '@/features/hero3d/quality'
import { usePageVisible } from '@/hooks/usePageVisible'
import { ScrollTrigger } from '@/lib/gsap'
import { GlassTube } from './GlassTube'
import { TUBE } from './tube.config'

interface TubeCanvasProps {
  readonly dpr: DprRange
  /** false con reduced-motion: queda quieto en su giro de reposo. */
  readonly animated: boolean
  /** Elemento cuyo paso por la pantalla marca el giro (la lista de pasos). */
  readonly trigger: RefObject<HTMLElement | null>
}

/** Escucha el scroll de `trigger` y pide un fotograma solo a este lienzo (no a los demás). */
function ScrollDriver({ trigger, progress, animated }: Omit<TubeCanvasProps, 'dpr'> & { progress: RefObject<number> }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    invalidate()
    const el = trigger.current
    if (!animated || !el) return
    const st = ScrollTrigger.create({
      trigger: el,
      // Mismo tramo que los pasos (línea de lectura a media pantalla): de frente al empezar y al acabar.
      start: 'top center',
      end: 'bottom center',
      onUpdate: ({ progress: p }) => {
        progress.current = p
        invalidate()
      },
    })
    return () => st.kill()
  }, [animated, invalidate, progress, trigger])
  return null
}

/**
 * Lienzo pequeño del tubo (chunk diferido: React.lazy + vendor-three).
 * frameloop "demand": solo dibuja cuando cambia el scroll; pestaña oculta → nada.
 */
export default function TubeCanvas({ dpr, animated, trigger }: TubeCanvasProps) {
  const progress = useRef(0)
  const visible = usePageVisible()
  const { fov, z } = TUBE.camera
  return (
    <Canvas
      frameloop={visible ? 'demand' : 'never'}
      dpr={[dpr[0], dpr[1]]}
      performance={{ min: PERFORMANCE_MIN }}
      camera={{ fov, position: [0, 0, z] }}
      gl={{ antialias: true, alpha: true }}
      className="pointer-events-none"
    >
      <AdaptiveQuality dpr={dpr} />
      <ScrollDriver trigger={trigger} progress={progress} animated={animated} />
      <GlassTube progress={progress} />
    </Canvas>
  )
}
