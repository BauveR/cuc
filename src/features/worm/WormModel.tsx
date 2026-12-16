import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useHeroGltf } from '@/features/hero3d/useHeroGltf'
import type { RunnerInput } from '@/features/runner/usePointerInput'
import { WORM } from './worm.config'
import { WormController } from './WormController'

interface WormModelProps {
  readonly input: RunnerInput
  /** false con reduced-motion: aparece ya en reposo, sin caer. */
  readonly animated: boolean
  /** La zona ya se ha visto: empieza a caer (una sola vez). */
  readonly seen: boolean
}

/** Carga el GLB (Suspense), la deja caer al verse y la mueve en cada frame. */
export function WormModel({ input, animated, seen }: WormModelProps) {
  const gltf = useHeroGltf(WORM.url)
  const controller = useMemo(() => new WormController(gltf), [gltf])

  useEffect(() => () => controller.dispose(), [controller])
  useEffect(() => {
    if (seen) controller.start(!animated)
  }, [controller, seen, animated])
  useFrame(({ camera }, delta) => controller.tick(camera, input.pointer, animated ? Math.min(delta, 0.05) : 0))

  return <primitive object={controller.group} />
}
