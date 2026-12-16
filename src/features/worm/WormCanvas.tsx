import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, invalidate, useThree } from '@react-three/fiber'
import { ACESFilmicToneMapping } from 'three'
import { ModelErrorBoundary } from '@/features/hero3d/ModelErrorBoundary'
import type { DprRange } from '@/features/hero3d/quality'
import { applyRoomEnvironment } from '@/features/runner/roomEnvironment'
import { usePointerInput } from '@/features/runner/usePointerInput'
import { useInViewport } from '@/hooks/useInViewport'
import { usePageVisible } from '@/hooks/usePageVisible'
import { WORM } from './worm.config'
import { WormModel } from './WormModel'

const { camera: CAM, lights } = WORM

function Environment() {
  const { gl, scene } = useThree()
  useEffect(() => applyRoomEnvironment(gl, scene), [gl, scene])
  return null
}

interface WormCanvasProps {
  readonly dpr: DprRange
  readonly animated: boolean
}

/**
 * Lienzo transparente de la lombriz (chunk diferido). Solo dibuja en
 * pantalla y con la pestaña visible; flota arriba con su forma y cae la
 * primera vez que se ve el suelo (casi al final de la sección). Con
 * reduced-motion pinta un fotograma (en reposo). Si el GLB falla, nada.
 */
export default function WormCanvas({ dpr, animated }: WormCanvasProps) {
  const stage = useRef<HTMLDivElement>(null)
  const floor = useRef<HTMLSpanElement>(null)
  const inView = useInViewport(stage)
  const floorInView = useInViewport(floor)
  const visible = usePageVisible()
  const [seen, setSeen] = useState(false)
  const active = inView && visible
  const zones = useMemo(() => [stage], [])
  const input = usePointerInput(stage, zones, animated && active)

  // Cae cuando se ve el suelo; una vez vista se queda "vista" (estado derivado, sin efecto).
  if (floorInView && !seen) setSeen(true)
  useEffect(() => {
    if (seen) invalidate()
  }, [seen])

  return (
    <div ref={stage} className="relative size-full">
      {/* A la altura del suelo: al verse, cae (antes flota arriba con su forma). */}
      <span ref={floor} className="absolute inset-x-0 bottom-[12%] h-px" />
      <Canvas
        frameloop={!active ? 'never' : animated ? 'always' : 'demand'}
        dpr={[dpr[0], dpr[1]]}
        shadows="percentage"
        camera={{ fov: CAM.fov, position: [...CAM.position], near: 0.1, far: 50 }}
        onCreated={({ camera }) => camera.lookAt(...CAM.target)}
        gl={{ antialias: true, alpha: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: lights.exposure }}
        className="pointer-events-none"
      >
        <Environment />
        <hemisphereLight args={[lights.sky, lights.ground, lights.ambient]} />
        <directionalLight castShadow intensity={lights.sun.intensity} position={[...lights.sun.position]} />
        <ModelErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <WormModel input={input} animated={animated} seen={seen} />
          </Suspense>
        </ModelErrorBoundary>
      </Canvas>
    </div>
  )
}
