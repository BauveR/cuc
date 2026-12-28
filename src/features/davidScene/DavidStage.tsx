import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useHeroGltf } from '@/features/hero3d/useHeroGltf'
import { DAVID_SCENES, type DavidSceneId } from './david.config'
import { LOOKS } from './look.config'
import { applyMetalReflections } from './metalReflections'
import { mountDavidScene, type DavidScene } from './mountScene'
import { sceneAt } from './timeline'
import { usePostFx } from './usePostFx'
import { useScrollProgress } from './useScrollProgress'

const [OFFICE, SYNTH] = DAVID_SCENES

interface DavidStageProps {
  readonly track: RefObject<HTMLElement | null>
  /** Primer fotograma dibujado: ya puede tapar el póster. */
  readonly onReady: () => void
  /** Bloom y corrección de color (GPU con margen); si no, render directo. */
  readonly effects: boolean
}

/**
 * Carga los dos GLB, monta cada uno en su Scene y, en cada fotograma pedido
 * por el scroll, dibuja la escena activa con su cámara (render manual:
 * prioridad 1 desactiva el render automático de R3F), con su aspecto
 * (LOOKS) si hay post-procesado.
 */
export function DavidStage({ track, onReady, effects }: DavidStageProps) {
  const office = useHeroGltf(OFFICE.url)
  const synth = useHeroGltf(SYNTH.url)
  const { gl, size, invalidate } = useThree()
  const scenes = useMemo<Record<DavidSceneId, DavidScene>>(
    () => ({ office: mountDavidScene('office', office.scene), synthwave: mountDavidScene('synthwave', synth.scene) }),
    [office, synth],
  )
  const progress = useScrollProgress(track, invalidate)
  const ready = useRef(false)
  const fx = usePostFx(effects)

  useEffect(() => {
    const all = Object.values(scenes)
    for (const s of all) s.attach()
    const releaseReflections = applyMetalReflections(gl, [office.scene, synth.scene])
    // Compila los shaders de ambas ya: sin tirón al pasar de una a otra.
    for (const s of all) gl.compile(s.scene, s.camera)
    invalidate()
    return () => {
      releaseReflections()
      for (const s of all) s.dispose()
    }
  }, [gl, scenes, invalidate, office, synth])

  useEffect(() => {
    for (const s of Object.values(scenes)) s.resize(size.width, size.height)
    invalidate()
  }, [scenes, size, invalidate])

  useFrame(() => {
    const { id, local } = sceneAt(progress.current)
    const active = scenes[id]
    active.update(local)
    if (fx.current) fx.current.render(active.scene, active.camera, LOOKS[id])
    else gl.render(active.scene, active.camera)
    if (!ready.current) {
      ready.current = true
      onReady()
    }
  }, 1)

  return null
}
