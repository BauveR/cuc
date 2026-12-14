import { Suspense, useEffect, useRef } from 'react'
import { Canvas, invalidate, useThree } from '@react-three/fiber'
import { ACESFilmicToneMapping } from 'three'
import { AdaptiveQuality } from '@/features/hero3d/AdaptiveQuality'
import { ModelErrorBoundary } from '@/features/hero3d/ModelErrorBoundary'
import { PERFORMANCE_MIN, type DprRange } from '@/features/hero3d/quality'
import { useInViewport } from '@/hooks/useInViewport'
import { usePageVisible } from '@/hooks/usePageVisible'
import { applyRoomEnvironment } from './roomEnvironment'
import { RunnerRig } from './RunnerRig'
import { RUNNER } from './runner.config'
import { usePointerInput } from './usePointerInput'

const { camera: CAM, lights } = RUNNER

/** Reflejos del barniz (ver applyRoomEnvironment). */
function Environment() {
  const { gl, scene } = useThree()
  useEffect(() => applyRoomEnvironment(gl, scene), [gl, scene])
  return null
}

interface RunnerCanvasProps {
  readonly dpr: DprRange
  /** false con reduced-motion: pose fija, sin seguir al cursor. */
  readonly animated: boolean
}

/**
 * Lienzo transparente del corredor (chunk diferido: React.lazy + vendor-three).
 * Solo dibuja mientras el hero está en pantalla y la pestaña visible; con
 * reduced-motion pinta un único fotograma. Si el GLB falla, no muestra nada.
 */
export default function RunnerCanvas({ dpr, animated }: RunnerCanvasProps) {
  const areaRef = useRef<HTMLDivElement>(null)
  const inView = useInViewport(areaRef)
  const visible = usePageVisible()
  const active = inView && visible
  const input = usePointerInput(areaRef, animated && active)

  useEffect(() => {
    if (active) invalidate()
  }, [active])

  return (
    <div ref={areaRef} className="size-full">
      <Canvas
        frameloop={!active ? 'never' : animated ? 'always' : 'demand'}
        dpr={[dpr[0], dpr[1]]}
        performance={{ min: PERFORMANCE_MIN }}
        shadows="percentage"
        camera={{ fov: CAM.fov, position: [...CAM.position], near: 0.1, far: 100 }}
        onCreated={({ camera }) => camera.lookAt(...CAM.target)}
        gl={{ antialias: true, alpha: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: lights.exposure }}
        className="pointer-events-none"
      >
        <AdaptiveQuality dpr={dpr} />
        <Environment />
        <hemisphereLight args={[lights.sky, lights.ground, lights.ambient]} />
        <directionalLight castShadow intensity={lights.sun.intensity} position={[...lights.sun.position]} />
        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <shadowMaterial opacity={0.1} />
        </mesh>
        <ModelErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <RunnerRig input={input} animated={animated} />
          </Suspense>
        </ModelErrorBoundary>
      </Canvas>
    </div>
  )
}
