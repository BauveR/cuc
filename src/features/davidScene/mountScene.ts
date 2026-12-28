import { PerspectiveCamera, Scene, type Object3D, type Texture } from 'three'
import { DAVID, DAVID_SCENES, type DavidSceneId } from './david.config'
import { createLightCones } from './lightCones'
import { prepareModel, release } from './modelPrep'
import { createMirrorFloor } from './mirrorFloor'
import { REFLECTIONS } from './reflections.config'
import { officeRig, synthRig } from './rigs'
import { createOfficeSky, createSynthSky } from './sky'
import { fovFor } from './timeline'
import { createHaze, VOLUMETRIC } from './volumetric.config'

/** Una escena del David lista para dibujar con su propia cámara. */
export interface DavidScene {
  readonly scene: Scene
  readonly camera: PerspectiveCamera
  readonly update: (progress: number) => void
  readonly resize: (width: number, height: number) => void
  /** Entornos horneados (uno por momento del recorrido) e intensidad; [] los quita. */
  readonly setEnvironments: (textures: readonly Texture[], intensity: number) => void
  /** Pone cielo, luces y modelo en la Scene (al montar el lienzo). */
  readonly attach: () => void
  /**
   * Los quita y libera cielo y luces (three los vuelve a subir a la GPU si se
   * reutilizan). El modelo es de la caché de useLoader: no se libera.
   */
  readonly dispose: () => void
}

/**
 * Monta cielo, luces y cámara (port de escenasDavid.ts) alrededor de la
 * geometría del GLB, en una Scene propia: las dos escenas comparten origen.
 */
export const mountDavidScene = (id: DavidSceneId, model: Object3D): DavidScene => {
  const config = DAVID_SCENES.find((s) => s.id === id) ?? DAVID_SCENES[0]
  const camera = new PerspectiveCamera(DAVID.vFov, 16 / 9, DAVID.near, DAVID.far)
  const office = id === 'office'
  const sky = office ? createOfficeSky() : createSynthSky()
  const rig = office ? officeRig(camera) : synthRig(camera, sky)
  prepareModel(model, office, config.hidden)

  const scene = new Scene()
  const mirror = REFLECTIONS[id].mirror
  const { cones, haze } = VOLUMETRIC[id]
  const extras = [
    sky,
    ...rig.lights,
    ...(mirror ? [createMirrorFloor(mirror)] : []),
    ...(cones ? createLightCones(model, cones) : []),
  ]
  scene.fog = haze ? createHaze(haze) : null
  let environments: readonly Texture[] = []
  const update = (progress: number) => {
    const p = Math.min(1, Math.max(0, progress))
    rig.update(p)
    scene.environment = environments[Math.round(p * (environments.length - 1))] ?? null
  }
  update(0)

  return {
    scene,
    camera,
    update,
    resize: (width, height) => {
      camera.aspect = width / height
      camera.fov = fovFor(camera.aspect, DAVID.vFov, config.minHFov)
      camera.updateProjectionMatrix()
    },
    setEnvironments: (textures, intensity) => {
      environments = textures
      scene.environmentIntensity = intensity
    },
    attach: () => void scene.add(...extras, model),
    dispose: () => {
      scene.remove(...extras, model)
      for (const o of extras) release(o)
    },
  }
}
