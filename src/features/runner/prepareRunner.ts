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
import { createJellyDepthMaterial, createJellyMaterial, type JellyUniforms } from './jellyMaterial'
import { LOOK, RUNNER } from './runner.config'
import { addThickness } from './thickness'

export interface PreparedRunner {
  readonly root: Object3D
  readonly mixer: AnimationMixer
  readonly run: AnimationAction
  readonly head: Bone | undefined
  readonly dispose: () => void
}

/**
 * Copia del GLB lista para animar: material gominola, capa interior (cara
 * de atrás, se ve el volumen a través del cuerpo), pre-paso de profundidad
 * (la capa frontal solo pinta la superficie más cercana), grosor por vértice y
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
  const depth = createJellyDepthMaterial(uniforms)
  for (const mesh of meshes) {
    addThickness(mesh, bones)
    mesh.castShadow = true
    mesh.material = front
    mesh.renderOrder = 2
    const inner = mesh.clone()
    inner.material = back
    inner.renderOrder = 1
    inner.castShadow = false
    // Pre-paso de profundidad entre la capa interior y la frontal.
    const prepass = mesh.clone()
    prepass.material = depth
    prepass.renderOrder = 1.5
    prepass.castShadow = false
    mesh.parent?.add(inner, prepass)
  }

  const mixer = new AnimationMixer(root)
  const clip = AnimationClip.findByName(gltf.animations, RUNNER.clip) ?? gltf.animations[0]
  if (!clip) throw new Error('runner.glb sin animaciones')
  const run = mixer.clipAction(clip)
  run.timeScale = 0
  run.play()

  const materials: Material[] = [front, back, depth]
  return {
    root,
    mixer,
    run,
    head: bones.find((b) => b.name === RUNNER.headBone),
    dispose: () => {
      mixer.stopAllAction()
      materials.forEach((m) => m.dispose())
    },
  }
}
