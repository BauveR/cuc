import { describe, expect, it } from 'vitest'
import { PerspectiveCamera, Vector3 } from 'three'
import { BowlWorld } from './bowlWorld'
import { HEARTS } from './hearts.config'
import { WORM } from './worm.config'
import { WormChain } from './wormChain'
import { WormPointer } from './wormPointer'
import type { WormInput } from './useWormInput'

const DT = 1 / 60
const LENGTHS = Array.from({ length: 15 }, () => 0.085)
const lying = () => new WormChain(Array.from({ length: 16 }, (_, i) => ({ x: (i - 7.5) * 0.085, y: 0.5, z: 0.3 })), LENGTHS)
const camera = () => {
  const c = new PerspectiveCamera(30, 1, 0.1, 50)
  c.position.set(...WORM.camera.position)
  c.lookAt(...WORM.camera.target)
  c.updateMatrixWorld()
  return c
}
const ndcOf = (cam: PerspectiveCamera, x: number, y: number, z: number) => {
  const v = new Vector3(x, y, z).project(cam)
  return { x: v.x, y: v.y }
}
const input = (pointer: WormInput['pointer']): WormInput => ({ pointer, pressed: false, hovering: false })

describe('arrastrar corazones', () => {
  it('también coge un corazón, lo levanta y al soltarlo cae', () => {
    const cam = camera()
    const world = new BowlWorld(lying())
    const heart = world.hearts[0]
    if (!heart) throw new Error('sin corazones')
    const [cx, cz] = WORM.plate.center
    heart.drop({ x: cx + 0.3, y: 0.3, z: cz })
    world.start() // las formas solo se mueven una vez ha caído la lombriz
    for (let i = 0; i < 120; i++) world.step(DT)
    const pointer = new WormPointer(world)
    const st = input(ndcOf(cam, heart.p.x, heart.p.y, heart.p.z))
    pointer.update(cam, st, DT)
    expect(st.hovering).toBe(true)
    st.pressed = true
    pointer.update(cam, st, DT)
    st.pointer = ndcOf(cam, heart.p.x, 0.9, heart.p.z)
    for (let i = 0; i < 60; i++) {
      pointer.update(cam, st, DT)
      world.step(DT, (k) => pointer.pin(k))
    }
    expect(heart.p.y).toBeGreaterThan(0.6)
    expect(heart.jiggle).toBeGreaterThan(0) // tiembla mientras se arrastra
    st.pressed = false
    pointer.update(cam, st, DT)
    for (let i = 0; i < 180; i++) world.step(DT)
    expect(heart.p.y).toBeLessThan(0.4 + HEARTS.radius)
  })

})
