import { describe, expect, it } from 'vitest'
import {
  AnimationClip,
  Bone,
  BoxGeometry,
  Group,
  NumberKeyframeTrack,
  PerspectiveCamera,
  Skeleton,
  SkinnedMesh,
  type Object3D,
} from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RunnerController } from './RunnerController'
import type { RunnerInput } from './usePointerInput'

/** GLB falso: caja con esqueleto root → hips y un clip "Run" que mueve hips. */
const fakeGltf = (): GLTF => {
  const [root, hips] = ['root', 'hips'].map((name) => Object.assign(new Bone(), { name })) as [Bone, Bone]
  root.add(hips)
  const mesh = new SkinnedMesh(new BoxGeometry(0.4, 1, 0.3))
  mesh.add(root)
  mesh.bind(new Skeleton([root, hips]))
  const run = new AnimationClip('Run', 1, [new NumberKeyframeTrack('hips.position[x]', [0, 1], [0, 0.5])])
  return { scene: new Group().add(mesh), animations: [run] } as unknown as GLTF
}

const IDLE = { ground: -0.3, active: false }
const makeCamera = (aspect: number) => {
  const camera = new PerspectiveCamera(30, aspect, 0.1, 50)
  camera.position.set(0, 0.9, 6)
  camera.lookAt(0, 0.5, 0)
  camera.updateMatrixWorld()
  return camera
}
const hipsOf = (root: Object3D): Object3D | undefined => root.getObjectByName('hips')

describe('RunnerController', () => {
  it('sigue corriendo tras dispose + reutilización (doble montaje de StrictMode)', () => {
    const controller = new RunnerController(fakeGltf())
    controller.dispose() // desmontaje simulado: el mismo controlador se vuelve a montar
    const camera = makeCamera(1)
    const input: RunnerInput = { pointer: { x: -0.9, y: 0 }, jumps: 0 }
    for (let i = 0; i < 20; i++) controller.tick(camera, input, 1 / 60, { ground: -0.3, home: -0.3, exit: 0, drop: IDLE })
    expect(hipsOf(controller.group)?.position.x).toBeGreaterThan(0) // el clip avanza
  })

  it('cae en la sección de destino (por encima del contenido) y vuelve al hero', () => {
    const controller = new RunnerController(fakeGltf())
    const camera = makeCamera(1)
    const input: RunnerInput = { pointer: null, jumps: 0 }
    const there = { ground: -0.308, home: -0.308, exit: 1, drop: { ground: -0.2, active: true } }
    expect(controller.tick(camera, input, 1 / 60, there)).toBe(true) // empieza a caer
    for (let i = 0; i < 90; i++) controller.tick(camera, input, 1 / 60, there)
    expect(controller.group.visible).toBe(true)
    const away = { ...there, home: 0.3, drop: { ground: -0.2, active: false } } // suelo del hero más arriba
    let lifted = true
    let prevY = controller.group.position.y
    for (let i = 0; i < 120 && lifted; i++) {
      lifted = controller.tick(camera, input, 1 / 60, away)
      expect(controller.group.position.y).toBeGreaterThanOrEqual(prevY - 1e-6) // sube sin saltos
      expect(controller.group.visible).toBe(true) // sin desaparecer
      prevY = controller.group.position.y
    }
    expect(lifted).toBe(false) // voló y se posó en el hero
    for (let i = 0; i < 30; i++) controller.tick(camera, input, 1 / 60, away)
    const holder = controller.group.children.at(-1)
    expect(holder?.position.z).toBe(0) // en primer plano, no en el horizonte (exit sigue a 1)
    expect(holder?.scale.x).toBeCloseTo(1)
    expect(controller.group.visible).toBe(true)
  })

  it('sin animación (dt = 0) no corre al fondo: se va con el hero y aparece en el destino', () => {
    const controller = new RunnerController(fakeGltf())
    const camera = makeCamera(1)
    const input: RunnerInput = { pointer: null, jumps: 0 }
    expect(controller.tick(camera, input, 0, { ground: 0.9, home: 0.9, exit: 0.6, drop: IDLE })).toBe(false)
    expect(controller.group.visible).toBe(true) // sin desvanecerse a mitad de salida
    expect(controller.tick(camera, input, 0, { ground: 1.2, home: 1.2, exit: 1, drop: { ground: -0.2, active: true } })).toBe(true)
  })

  it('se queda dentro de la pantalla (móvil en vertical)', () => {
    const controller = new RunnerController(fakeGltf())
    const camera = makeCamera(0.46)
    const input: RunnerInput = { pointer: null, jumps: 0 }
    for (let i = 0; i < 120; i++) controller.tick(camera, input, 1 / 60, { ground: -0.308, home: -0.308, exit: 0, drop: IDLE })
    const holder = controller.group.children.at(-1)
    expect(holder?.position.x).toBeLessThan(0.74 - 0.3) // startX 1.3 quedaría fuera
  })

  it('sube o baja con el suelo de su sección', () => {
    const controller = new RunnerController(fakeGltf())
    const camera = makeCamera(1)
    const input: RunnerInput = { pointer: null, jumps: 0 }
    controller.tick(camera, input, 0, { ground: -0.308, home: -0.308, exit: 0, drop: IDLE })
    expect(controller.group.position.y).toBeCloseTo(0, 1)
    controller.tick(camera, input, 0, { ground: 0.5, home: 0.5, exit: 0, drop: IDLE }) // la sección subió con el scroll
    expect(controller.group.position.y).toBeGreaterThan(1)
  })
})
