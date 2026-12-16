import { describe, expect, it } from 'vitest'
import { PerspectiveCamera, Vector3 } from 'three'
import { WORM } from './worm.config'
import { BowlWorld } from './bowlWorld'
import { WormChain } from './wormChain'
import { WormPointer } from './wormPointer'
import type { WormInput } from './useWormInput'

const DT = 1 / 60
const LENGTHS = Array.from({ length: 15 }, () => 0.085)
/** Tumbada sobre x, centrada, en el suelo. */
const lying = () => new WormChain(Array.from({ length: 16 }, (_, i) => ({ x: (i - 7.5) * 0.085, y: WORM.radius, z: 0 })), LENGTHS)
const camera = () => {
  const c = new PerspectiveCamera(30, 1, 0.1, 50)
  c.position.set(...WORM.camera.position)
  c.lookAt(...WORM.camera.target)
  c.updateMatrixWorld()
  return c
}
/** NDC en pantalla de un punto del mundo. */
const ndcOf = (cam: PerspectiveCamera, x: number, y: number, z: number) => {
  const v = new Vector3(x, y, z).project(cam)
  return { x: v.x, y: v.y }
}
const input = (pointer: WormInput['pointer'], pressed = false): WormInput => ({ pointer, pressed, hovering: false })

describe('WormPointer', () => {
  it('encima de la lombriz → hovering (mano); lejos, no', () => {
    const cam = camera()
    const pointer = new WormPointer(new BowlWorld(lying()))
    const over = input(ndcOf(cam, 0, WORM.radius, 0))
    pointer.update(cam, over, DT)
    expect(over.hovering).toBe(true)
    const away = input({ x: 0.9, y: 0.9 })
    pointer.update(cam, away, DT)
    expect(away.hovering).toBe(false)
  })

  it('pulsada la coge, la levanta con el cursor (elástica) y al soltar cae', () => {
    const cam = camera()
    const chain = lying()
    const pointer = new WormPointer(new BowlWorld(chain))
    const st = input(ndcOf(cam, 0, WORM.radius, 0))
    pointer.update(cam, st, DT)
    st.pressed = true
    pointer.update(cam, st, DT)
    expect(pointer.dragging).toBe(true)
    st.pointer = ndcOf(cam, 0, 0.8, 0)
    for (let i = 0; i < 60; i++) {
      pointer.update(cam, st, DT)
      pointer.pin(1)
      chain.step(DT)
    }
    const top = Math.max(...chain.points.map((p) => p.y))
    expect(top).toBeGreaterThan(0.6) // levantada
    st.pressed = false
    pointer.update(cam, st, DT)
    expect(pointer.dragging).toBe(false)
    for (let i = 0; i < 240; i++) chain.step(DT)
    expect(Math.max(...chain.points.map((p) => p.y))).toBeLessThan(0.3) // cayó al suelo
  })

  it('al soltarla de golpe no sale disparada (velocidad limitada)', () => {
    const chain = lying()
    chain.pin(7, { x: 0, y: 0.5, z: 0 })
    chain.step(1 / 120) // un salto enorme en un paso (60 u/s)
    chain.pin(0, null)
    chain.clampSpeed(WORM.drag.throw)
    let top = 0
    for (let i = 0; i < 240; i++) {
      chain.step(1 / 120)
      top = Math.max(top, ...chain.points.map((p) => p.y))
    }
    expect(top).toBeLessThan(1) // sin el límite subiría decenas de unidades
  })

  it('la cadena no pasa del límite lateral', () => {
    const chain = lying()
    chain.xLimit = 0.3
    for (let i = 0; i < 30; i++) chain.step(DT)
    for (const p of chain.points) expect(Math.abs(p.x)).toBeLessThanOrEqual(0.3 + 1e-9)
  })
})
