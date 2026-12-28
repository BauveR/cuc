import { PerspectiveCamera, Scene, type Material, type Texture, type Mesh, type MeshBasicMaterial, type MeshStandardMaterial, type Object3D } from 'three'
import { DAVID, DAVID_SCENES, type DavidSceneId } from './david.config'
import { createMirrorFloor } from './mirrorFloor'
import { REFLECTIONS } from './reflections.config'
import { officeRig, synthRig } from './rigs'
import { createOfficeSky, createSynthSky } from './sky'
import { fovFor } from './timeline'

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

/** Oculta los nodos de `hidden`; sombras solo en la oficina; pantallas y sol (sin luz, color por vértice) más brillantes. */
const prepareModel = (model: Object3D, shadows: boolean, hidden: readonly string[]): void => {
  model.traverse((o) => {
    if (hidden.includes(o.name)) o.visible = false
    const mesh = o as Mesh
    if (!mesh.isMesh) return
    const mat = mesh.material as Material
    if (shadows) mesh.castShadow = mesh.receiveShadow = !mat.transparent
    const basic = mat as MeshBasicMaterial
    if (basic.isMeshBasicMaterial) basic.color.setScalar(DAVID.glow)
    const tweak = DAVID.materials[mat.name]
    if (tweak) (mat as MeshStandardMaterial).roughness = tweak.roughness
  })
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
  const extras = [sky, ...rig.lights, ...(mirror ? [createMirrorFloor(mirror)] : [])]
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
      sky.geometry.dispose()
      sky.material.dispose()
      for (const o of extras.slice(1)) (o as { dispose?: () => void }).dispose?.()
    },
  }
}
