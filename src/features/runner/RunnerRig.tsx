import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useHeroGltf } from '@/features/hero3d/useHeroGltf'
import { afterIntro } from '@/features/intro/introGate'
import { RunnerController } from './RunnerController'
import { RUNNER } from './runner.config'
import type { StageRead } from './stage'
import type { RunnerInput } from './usePointerInput'

interface RunnerRigProps {
  readonly input: RunnerInput
  /** false con reduced-motion: una pose fija, sin seguir al cursor. */
  readonly animated: boolean
  /** Suelo y progreso de salida (ver stage.ts); se lee en cada frame. */
  readonly readStage: () => StageRead
  /** Se llama solo cuando cambia: true = por encima del contenido. */
  readonly onLift: (lifted: boolean) => void
}

/** Carga el GLB (Suspense), saluda y mueve el personaje en cada frame (RunnerController). */
export function RunnerRig({ input, animated, readStage, onLift }: RunnerRigProps) {
  const gltf = useHeroGltf(RUNNER.url)
  const controller = useMemo(() => new RunnerController(gltf), [gltf])

  useEffect(() => () => controller.dispose(), [controller])
  // Saluda al aparecer, cuando la cortinilla (si la hay) empieza a subir.
  useEffect(() => {
    if (animated) afterIntro(() => controller.arms.greet())
  }, [controller, animated])
  const lifted = useRef(false)
  useFrame(({ camera }, delta) => {
    const lift = controller.tick(camera, input, animated ? Math.min(delta, 0.05) : 0, readStage())
    if (lift === lifted.current) return
    lifted.current = lift
    onLift(lift)
  })

  return <primitive object={controller.group} />
}
