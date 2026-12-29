import { describe, expect, it } from 'vitest'
import type { Object3D } from 'three'
import { fakeRunnerGltf as fakeGltf, runnerCamera as makeCamera } from './fakeRunnerGltf'
import { RunnerController } from './RunnerController'
import type { RunnerInput } from './usePointerInput'

const zone = (ground: number, active: boolean, x: number | null = 0) => ({ x, ground, top: ground + 0.6, bottom: ground - 0.6, active })
const HERO = zone(-0.308, true, null) // y = 0 del mundo con la cámara del config
const IDLE = zone(-0.3, false)
const HERE = zone(-0.2, true)
const at = (hero = HERO, drop = IDLE) => ({ hero, drop })
const setup = (aspect = 1) => {
  const input: RunnerInput = { pointer: null }
  return { controller: new RunnerController(fakeGltf()), camera: makeCamera(aspect), input }
}
const holderOf = (c: RunnerController) => c.group.children.at(-1) as Object3D
const run = (c: RunnerController, camera: ReturnType<typeof makeCamera>, input: RunnerInput, frames: number, stage = at()) => {
  let lifted = false
  for (let i = 0; i < frames; i++) lifted = c.tick(camera, input, 1 / 60, stage)
  return lifted
}

describe('RunnerController', () => {
  it('en el hero flota a tamaño entero en su reposo y no corre', () => {
    const { controller, camera, input } = setup()
    expect(run(controller, camera, input, 60)).toBe(false) // bajo el contenido
    const holder = holderOf(controller)
    expect(holder.scale.x).toBe(1)
    expect(holder.position.x).toBeCloseTo(1.3, 0) // RUNNER.startX
    expect(controller.group.position.y).toBeCloseTo(0, 1)
    expect(controller.group.children.some((c) => c.type === 'Mesh')).toBe(false) // sin plano de sombra
  })

  it('sigue al cursor en x e y y gira sobre su eje (mismo componente que en la sección)', () => {
    const { controller, camera, input } = setup()
    run(controller, camera, input, 10)
    const holder = holderOf(controller)
    const spin = holder.rotation.y
    input.pointer = { x: -0.3, y: 0.2 }
    run(controller, camera, input, 400)
    expect(holder.position.x).toBeLessThan(0)
    expect(holder.rotation.y).toBeGreaterThan(spin + 1)
  })

  it('no se sale de su sección: si el hero sube con el scroll, se va con él', () => {
    const { controller, camera, input } = setup()
    input.pointer = { x: 0, y: -0.9 } // abajo de la pantalla
    run(controller, camera, input, 200, at(zone(1.2, true, null)))
    const feet = controller.group.position.y + holderOf(controller).position.y
    expect(feet).toBeGreaterThan(0.9) // el borde inferior del hero ya está arriba
  })

  it('al llegar a la sección encoge, va por encima del contenido y sigue flotando desde donde estaba', () => {
    const { controller, camera, input } = setup()
    run(controller, camera, input, 30)
    const holder = holderOf(controller)
    const before = controller.group.position.y + holder.position.y
    expect(controller.tick(camera, input, 1 / 60, at(HERO, HERE))).toBe(true)
    const after = controller.group.position.y + holder.position.y
    expect(Math.abs(after - before)).toBeLessThan(0.1) // sin saltos al cambiar de zona
    run(controller, camera, input, 120, at(HERO, HERE))
    expect(holder.scale.x).toBeCloseTo(0.5, 2)
    expect(run(controller, camera, input, 120)).toBe(false) // vuelve al hero
    expect(holder.scale.x).toBeCloseTo(1, 2)
  })

  it('sin animación (dt = 0) aparece directamente en su sitio', () => {
    const { controller, camera, input } = setup()
    expect(controller.tick(camera, input, 0, at())).toBe(false)
    expect(controller.tick(camera, input, 0, at(HERO, HERE))).toBe(true)
    expect(holderOf(controller).scale.x).toBe(0.5)
  })

  it('se queda dentro de la pantalla (móvil en vertical)', () => {
    const { controller, camera, input } = setup(0.46)
    run(controller, camera, input, 120)
    expect(holderOf(controller).position.x).toBeLessThan(0.74 - 0.3) // startX 1.3 quedaría fuera
  })
})
