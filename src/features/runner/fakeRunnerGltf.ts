import {
  AnimationClip,
  Bone,
  BoxGeometry,
  Group,
  NumberKeyframeTrack,
  PerspectiveCamera,
  Skeleton,
  SkinnedMesh,
} from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'

/** Solo para tests: GLB falso, caja de 1 de alto (pies en 0) con esqueleto root → hips y un clip "Run". */
export const fakeRunnerGltf = (): GLTF => {
  const [root, hips] = ['root', 'hips'].map((name) => Object.assign(new Bone(), { name })) as [Bone, Bone]
  root.add(hips)
  const mesh = new SkinnedMesh(new BoxGeometry(0.4, 1, 0.3).translate(0, 0.5, 0))
  mesh.add(root)
  mesh.bind(new Skeleton([root, hips]))
  const run = new AnimationClip('Run', 1, [new NumberKeyframeTrack('hips.position[x]', [0, 1], [0, 0.5])])
  return { scene: new Group().add(mesh), animations: [run] } as unknown as GLTF
}

/** Solo para tests: la cámara del config con otra proporción. */
export const runnerCamera = (aspect: number) => {
  const camera = new PerspectiveCamera(30, aspect, 0.1, 50)
  camera.position.set(0, 0.9, 6)
  camera.lookAt(0, 0.5, 0)
  camera.updateMatrixWorld()
  return camera
}
