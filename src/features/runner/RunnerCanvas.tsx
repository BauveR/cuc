import { Suspense, useEffect, useMemo, useRef } from 'react'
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
import { useRunnerStage } from './useRunnerStage'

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
  /** Avisa cuando debe ir por encima del contenido (fuera del hero). */
  readonly onLift: (lifted: boolean) => void
}

/**
 * Lienzo transparente del corredor (chunk diferido: React.lazy + vendor-three).
 * Ocupa la capa fija; el personaje vive en el hero o en la sección de destino
 * (su suelo sigue al scroll). Solo dibuja mientras alguna de las dos está en
 * pantalla y la pestaña visible; con
 * reduced-motion pinta solo al hacer scroll. Si el GLB falla, no muestra nada.
 */
export default function RunnerCanvas({ dpr, animated, onLift }: RunnerCanvasProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const stage = useRunnerStage(stageRef, animated)
  const heroInView = useInViewport(stage.hero)
  const dropInView = useInViewport(stage.drop)
  const visible = usePageVisible()
  const active = (heroInView || dropInView) && visible
  const zones = useMemo(() => [stage.hero, stage.drop], [stage.hero, stage.drop])
  const input = usePointerInput(stageRef, zones, animated && active)

  useEffect(() => {
    if (!active) return
    invalidate()
    if (animated) return
    // Sin animación (frameloop demand): un fotograma por scroll para que siga a su sección.
    const onScroll = () => invalidate()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [active, animated])

  return (
    <div ref={stageRef} className="size-full">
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
        <ModelErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <RunnerRig input={input} animated={animated} readStage={stage.read} onLift={onLift} />
          </Suspense>
        </ModelErrorBoundary>
      </Canvas>
    </div>
  )
}
