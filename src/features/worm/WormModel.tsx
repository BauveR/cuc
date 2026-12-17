import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useHeroGltf } from '@/features/hero3d/useHeroGltf'
import { HEARTS } from './hearts.config'
import type { WormInput } from './useWormInput'
import { WormController } from './WormController'

interface WormModelProps {
  readonly input: WormInput
  /** false con reduced-motion: aparece ya en reposo, sin caer. */
  readonly animated: boolean
  /** Cuántas formas deben haber caído (1 = la lombriz … 5 = todas). */
  readonly drops: number
}

/** Carga el corazón (Suspense), suelta las formas que tocan y mueve el bowl en cada frame. */
/**
 * Tope del paso de tiempo por frame: con menos de ~10 fps la física va más
 * lenta (sin tope saltaría). Con 0.05 ya iba a cámara lenta por debajo de 20.
 */
const MAX_DT = 0.1

export function WormModel({ input, animated, drops }: WormModelProps) {
  const heart = useHeroGltf(HEARTS.url)
  const controller = useMemo(() => new WormController(heart), [heart])

  useEffect(() => () => controller.dispose(), [controller])
  useEffect(() => {
    if (drops > 0) controller.drop(drops, !animated)
  }, [controller, drops, animated])
  const cursor = useRef<string | null>(null)
  useEffect(
    () => () => {
      document.documentElement.style.removeProperty('cursor')
    },
    [],
  )
  useFrame(({ camera }, delta) => {
    controller.tick(camera, input, animated ? Math.min(delta, MAX_DT) : 0)
    // Mano al pasar por encima, puño al arrastrar (solo cuando cambia).
    if (controller.cursor === cursor.current) return
    cursor.current = controller.cursor
    if (cursor.current) document.documentElement.style.cursor = cursor.current
    else document.documentElement.style.removeProperty('cursor')
  })

  return <primitive object={controller.group} />
}
