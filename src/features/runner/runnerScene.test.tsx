import { describe, expect, it, vi } from 'vitest'
import ReactThreeTestRenderer from '@react-three/test-renderer'
import {
  AnimationClip,
  Bone,
  BoxGeometry,
  Group,
  NumberKeyframeTrack,
  PointLight,
  Skeleton,
  SkinnedMesh,
  type Object3D,
} from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RunnerRig } from './RunnerRig'
import { RUNNER } from './runner.config'
import type { RunnerInput } from './usePointerInput'

vi.unmock('@react-three/fiber') // R3F real, sin GPU

const loadGltf = vi.hoisted(() => vi.fn())
vi.mock('@/features/hero3d/useHeroGltf', () => ({ useHeroGltf: loadGltf }))

/** GLB falso: caja con esqueleto root → hips → head y un clip "Run". */
const fakeGltf = (): GLTF => {
  const [root, hips, head] = ['root', 'hips', 'head'].map((name) => Object.assign(new Bone(), { name })) as [Bone, Bone, Bone]
  head.position.y = 0.6
  root.add(hips)
  hips.add(head)
  const mesh = new SkinnedMesh(new BoxGeometry(0.4, 1, 0.3))
  mesh.add(root)
  mesh.bind(new Skeleton([root, hips, head]))
  const run = new AnimationClip('Run', 1, [new NumberKeyframeTrack('hips.position[x]', [0, 1], [0, 0.1])])
  return { scene: new Group().add(mesh), animations: [run] } as unknown as GLTF
}

const find = <T extends Object3D>(root: Object3D, test: (o: Object3D) => o is T): T[] => {
  const out: T[] = []
  root.traverse((o) => test(o) && out.push(o))
  return out
}
const isSkinned = (o: Object3D): o is SkinnedMesh => o instanceof SkinnedMesh
const isLight = (o: Object3D): o is PointLight => o instanceof PointLight
const stage = () => ({ ground: -0.308, home: -0.308, exit: 0, drop: { ground: -0.3, active: false } }) // y = 0 del mundo con la cámara del config

describe('<RunnerRig />', () => {
  it('gominola de dos capas con grosor, y dos luces de color', async () => {
    loadGltf.mockReturnValue(fakeGltf())
    const input: RunnerInput = { pointer: null, jumps: 0 }
    const r = await ReactThreeTestRenderer.create(<RunnerRig input={input} animated readStage={stage} onLift={() => undefined} />)
    const scene = r.scene.instance
    const skinned = find(scene, isSkinned)
    expect(skinned).toHaveLength(2) // cuerpo + capa interior
    expect(skinned.map((m) => m.renderOrder).sort()).toEqual([1, 2])
    expect(skinned[0]?.geometry.getAttribute('aThick')).toBeDefined()
    expect(find(scene, isLight)).toHaveLength(2)
  })

  it('persigue el puntero y consume los saltos', async () => {
    loadGltf.mockReturnValue(fakeGltf())
    const input: RunnerInput = { pointer: { x: -0.9, y: 0 }, jumps: 1 }
    const r = await ReactThreeTestRenderer.create(<RunnerRig input={input} animated readStage={stage} onLift={() => undefined} />)
    const holder = find(r.scene.instance, isSkinned)[0]?.parent?.parent?.parent as Object3D
    await ReactThreeTestRenderer.act(() => r.advanceFrames(30, 1 / 60))
    expect(input.jumps).toBe(0)
    expect(holder.position.x).toBeLessThan(RUNNER.startX) // corre hacia la izquierda
    const [blue] = find(r.scene.instance, isLight)
    expect(blue?.position.x).toBeCloseTo(holder.position.x - 1.6, 5) // la luz lo acompaña
  })

  it('reduced-motion: la pose no avanza', async () => {
    loadGltf.mockReturnValue(fakeGltf())
    const input: RunnerInput = { pointer: { x: -0.9, y: 0 }, jumps: 0 }
    const r = await ReactThreeTestRenderer.create(<RunnerRig input={input} animated={false} readStage={stage} onLift={() => undefined} />)
    const holder = find(r.scene.instance, isSkinned)[0]?.parent?.parent?.parent as Object3D
    await ReactThreeTestRenderer.act(() => r.advanceFrames(30, 1 / 60))
    expect(holder.position.x).toBeCloseTo(RUNNER.startX, 5)
    await r.unmount()
  })
})
