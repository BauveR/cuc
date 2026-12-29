import { describe, expect, it } from 'vitest'
import type { Object3D } from 'three'
import { fakeRunnerGltf as fakeGltf, runnerCamera as makeCamera } from './fakeRunnerGltf'
import { RunnerController } from './RunnerController'
import type { RunnerInput } from './usePointerInput'

const IDLE = { x: 0, ground: -0.3, active: false }
const HERE = { x: 0, ground: -0.2, active: true }
const at = (home: number, drop = IDLE) => ({ home, drop })
const setup = (aspect = 1) => {
  const input: RunnerInput = { pointer: null, jumps: 0 }
  return { controller: new RunnerController(fakeGltf()), camera: makeCamera(aspect), input }
}
const hipsOf = (root: Object3D): Object3D | undefined => root.getObjectByName('hips')

describe('RunnerController', () => {
  it('sigue corriendo tras dispose + reutilización (doble montaje de StrictMode)', () => {
    const { controller, camera, input } = setup()
    controller.dispose() // desmontaje simulado: el mismo controlador se vuelve a montar
    input.pointer = { x: -0.9, y: 0 }
    for (let i = 0; i < 20; i++) controller.tick(camera, input, 1 / 60, at(-0.3))
    expect(hipsOf(controller.group)?.position.x).toBeGreaterThan(0) // el clip avanza
  })

  it('al bajar no corre al fondo: se va con el hero, en primer plano', () => {
    const { controller, camera, input } = setup()
    for (let i = 0; i < 30; i++) controller.tick(camera, input, 1 / 60, at(0.6))
    const holder = controller.group.children.at(-1)
    expect(holder?.position.z).toBe(0)
    expect(holder?.rotation.y).toBeCloseTo(0, 1) // sigue de frente
    expect(controller.group.position.y).toBeGreaterThan(1)
  })

  it('flota en la sección de destino (por encima del contenido), gira y sigue al cursor en x e y', () => {
    const { controller, camera, input } = setup()
    expect(controller.tick(camera, input, 1 / 60, at(1.5, HERE))).toBe(true) // entra
    const holder = controller.group.children.at(-1)
    const startY = holder?.position.y ?? 0
    for (let i = 0; i < 30; i++) controller.tick(camera, input, 1 / 60, at(1.5, HERE))
    expect(holder?.position.y).toBeLessThan(startY) // entra bajando desde arriba
    input.pointer = { x: 0.5, y: 0.4 }
    const spin = holder?.rotation.y ?? 0
    for (let i = 0; i < 400; i++) controller.tick(camera, input, 1 / 60, at(1.5, HERE))
    expect(holder?.rotation.y).toBeGreaterThan(spin + 1) // gira sobre su eje
    expect(holder?.position.x).toBeGreaterThan(0.3) // hacia el cursor
    expect(controller.group.children.find((c) => c.type === 'Mesh')).toBeDefined()
  })

  it('vuelve flotando al hero, se endereza y se posa', () => {
    const { controller, camera, input } = setup()
    for (let i = 0; i < 60; i++) controller.tick(camera, input, 1 / 60, at(1.5, HERE))
    let lifted = true
    for (let i = 0; i < 600 && lifted; i++) lifted = controller.tick(camera, input, 1 / 60, at(0.3))
    expect(lifted).toBe(false) // se posó en el hero
    for (let i = 0; i < 60; i++) controller.tick(camera, input, 1 / 60, at(0.3))
    const holder = controller.group.children.at(-1)
    expect(holder?.scale.x).toBeCloseTo(1, 1)
    expect(Math.abs(holder?.rotation.x ?? 1) + Math.abs(holder?.rotation.z ?? 1)).toBeLessThan(0.05)
  })

  it('sin animación (dt = 0) aparece directamente en el destino', () => {
    const { controller, camera, input } = setup()
    expect(controller.tick(camera, input, 0, at(0.9))).toBe(false)
    expect(controller.tick(camera, input, 0, at(1.2, HERE))).toBe(true)
  })

  it('se queda dentro de la pantalla (móvil en vertical)', () => {
    const { controller, camera, input } = setup(0.46)
    for (let i = 0; i < 120; i++) controller.tick(camera, input, 1 / 60, at(-0.308))
    const holder = controller.group.children.at(-1)
    expect(holder?.position.x).toBeLessThan(0.74 - 0.3) // startX 1.3 quedaría fuera
  })

  it('sube o baja con el suelo de su sección', () => {
    const { controller, camera, input } = setup()
    controller.tick(camera, input, 0, at(-0.308))
    expect(controller.group.position.y).toBeCloseTo(0, 1)
    controller.tick(camera, input, 0, at(0.5)) // la sección subió con el scroll
    expect(controller.group.position.y).toBeGreaterThan(1)
  })
})
