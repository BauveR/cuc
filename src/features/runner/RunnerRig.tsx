import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useHeroGltf } from '@/features/hero3d/useHeroGltf'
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
}

/** Carga el GLB (Suspense) y mueve el personaje en cada frame (RunnerController). */
export function RunnerRig({ input, animated, readStage }: RunnerRigProps) {
  const gltf = useHeroGltf(RUNNER.url)
  const controller = useMemo(() => new RunnerController(gltf), [gltf])

  useEffect(() => () => controller.dispose(), [controller])
  useFrame(({ camera }, delta) =>
    controller.tick(camera, input, animated ? Math.min(delta, 0.05) : 0, readStage()),
  )

  return <primitive object={controller.group} />
}
