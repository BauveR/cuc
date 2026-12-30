import {
  AnimationClip,
  AnimationMixer,
  BackSide,
  FrontSide,
  type AnimationAction,
  type Bone,
  type Material,
  type Mesh,
  type Object3D,
} from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { createJellyMaterial, type JellyUniforms } from './jellyMaterial'
import { LOOK, RUNNER } from './runner.config'
import { childBone, restorable } from './bonePose'
import { addThickness } from './thickness'

export interface PreparedRunner {
  readonly root: Object3D
  readonly mixer: AnimationMixer
  readonly run: AnimationAction
  readonly head: Bone | undefined
  /** Brazos (izquierdo, derecho). GLTFLoader quita el punto: upper_arm.L → upper_armL. */
  readonly arms: readonly [Bone | undefined, Bone | undefined]
  /** Muslos (izquierdo, derecho): flotando se mueven sueltos. */
  readonly legs: readonly [Bone | undefined, Bone | undefined]
  /** mixer.update sin arrastrar los giros procedurales del frame anterior (ver restorable). */
  readonly update: (dt: number) => void
  readonly dispose: () => void
}

/**
 * Copia del GLB lista para animar: material gominola, capa interior (cara
 * de atrás, se ve el volumen a través del cuerpo), grosor por vértice y
 * clip de carrera en marcha. Clona la escena (con su esqueleto) para no
 * mutar la del caché de R3F.
 */
export const prepareRunner = (gltf: GLTF, uniforms: JellyUniforms): PreparedRunner => {
  const root = cloneSkinned(gltf.scene)
  const meshes: Mesh[] = []
  const bones: Bone[] = []
  root.traverse((o) => {
    if ((o as Bone).isBone) bones.push(o as Bone)
    if ((o as Mesh).isMesh) meshes.push(o as Mesh)
  })
  root.updateMatrixWorld(true)

  const front = createJellyMaterial(uniforms, FrontSide, 1)
  const back = createJellyMaterial(uniforms, BackSide, LOOK.back)
  for (const mesh of meshes) {
    addThickness(mesh, bones)
    mesh.material = front
    mesh.renderOrder = 2
    const inner = mesh.clone()
    inner.material = back
    inner.renderOrder = 1
    mesh.parent?.add(inner)
  }

  const mixer = new AnimationMixer(root)
  const clip = AnimationClip.findByName(gltf.animations, RUNNER.clip) ?? gltf.animations[0]
  if (!clip) throw new Error('runner.glb sin animaciones')
  const run = mixer.clipAction(clip)
  run.timeScale = 0
  run.play()

  const materials: Material[] = [front, back]
  const byName = (name: string) => bones.find((b) => b.name === name)
  const head = byName(RUNNER.headBone)
  const arms = [byName('upper_armL'), byName('upper_armR')] as const
  const legs = [byName('thighL'), byName('thighR')] as const
  const shins = legs.map(childBone)
  // Todo hueso con giros procedurales (columna, brazos, piernas y pies) se restaura antes del mixer.
  const touched = restorable([head, head?.parent as Bone | undefined, ...arms, ...legs, ...arms.map(childBone), ...shins, ...shins.map(childBone)])
  return {
    root,
    mixer,
    run,
    head,
    arms,
    legs,
    update: (dt) => {
      touched.restore()
      mixer.update(dt)
      touched.save()
    },
    // Sin stopAllAction: StrictMode desmonta y vuelve a montar el mismo
    // controlador (useMemo) y el clip quedaba parado → no caminaba al recargar.
    // Los materiales liberados se recompilan solos si se vuelven a usar.
    dispose: () => materials.forEach((m) => m.dispose()),
  }
}
