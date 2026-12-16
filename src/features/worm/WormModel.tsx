import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { WormInput } from './useWormInput'
import { WormController } from './WormController'

interface WormModelProps {
  readonly input: WormInput
  /** false con reduced-motion: aparece ya en reposo, sin caer. */
  readonly animated: boolean
  /** La zona ya se ha visto: empieza a caer (una sola vez). */
  readonly seen: boolean
}

/** Crea la lombriz, la deja caer al verse y la mueve en cada frame. */
export function WormModel({ input, animated, seen }: WormModelProps) {
  const controller = useMemo(() => new WormController(), [])

  useEffect(() => () => controller.dispose(), [controller])
  useEffect(() => {
    if (seen) controller.start(!animated)
  }, [controller, seen, animated])
  const cursor = useRef<string | null>(null)
  useEffect(
    () => () => {
      document.documentElement.style.removeProperty('cursor')
    },
    [],
  )
  useFrame(({ camera }, delta) => {
    controller.tick(camera, input, animated ? Math.min(delta, 0.05) : 0)
    // Mano al pasar por encima, puño al arrastrar (solo cuando cambia).
    if (controller.cursor === cursor.current) return
    cursor.current = controller.cursor
    if (cursor.current) document.documentElement.style.cursor = cursor.current
    else document.documentElement.style.removeProperty('cursor')
  })

  return <primitive object={controller.group} />
}
