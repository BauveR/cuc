import { describe, expect, it } from 'vitest'
import { Bone, Vector3 } from 'three'
import { Think } from './think'

const DT = 1 / 60

/** Esqueleto como el de runner.glb: spine → brazos (colgando) → antebrazos; cabeza. */
const skeleton = () => {
  const spine = new Bone()
  const head = new Bone()
  head.position.set(0, 0.22, 0)
  const arm = (side: 1 | -1) => {
    const upper = new Bone()
    upper.position.set(0.13 * side, 0.18, 0)
    upper.quaternion.set(0.982, 0.189 * side, 0, 0).normalize()
    const fore = new Bone()
    fore.position.set(0, 0.1616, 0)
    fore.quaternion.set(0, 0, 0.0846 * side, 0.9964).normalize()
    upper.add(fore)
    spine.add(upper)
    return { upper, fore }
  }
  const left = arm(1)
  const right = arm(-1)
  spine.add(head)
  return { spine, head, left, right }
}

/** Punta del antebrazo (mano) en el marco del tronco. */
const hand = (fore: Bone, spine: Bone) => {
  spine.updateMatrixWorld(true)
  return fore.localToWorld(new Vector3(0, 0.16, 0))
}

describe('Think (pose pensativa)', () => {
  it('lleva la mano derecha a la barbilla, delante de la cara', () => {
    const { spine, head, left, right } = skeleton()
    const think = new Think(left.upper, right.upper, head)
    for (let i = 0; i < 60; i++) think.step(true, DT)
    const chin = new Vector3(0, 0.22, 0.08)
    expect(hand(right.fore, spine).distanceTo(chin)).toBeLessThan(0.04)
  })

  it('el brazo izquierdo cruza por delante hacia la derecha; la cabeza se ladea', () => {
    const { spine, head, left, right } = skeleton()
    new Think(left.upper, right.upper, head).step(true, 0)
    const h = hand(left.fore, spine)
    expect(h.x).toBeLessThan(0.05)
    expect(h.z).toBeGreaterThan(0.05)
    expect(head.rotation.z).toBeGreaterThan(0.1)
  })

  it('entra y sale suave; sin animación (dt = 0) cambia al instante', () => {
    const { head, left, right } = skeleton()
    const think = new Think(left.upper, right.upper, head)
    const first = think.step(true, DT)
    expect(first).toBeGreaterThan(0)
    expect(first).toBeLessThan(0.1)
    expect(think.step(false, 0)).toBe(0)
    expect(think.step(true, 0)).toBe(1)
    expect(() => new Think(undefined, undefined, undefined).step(true, DT)).not.toThrow()
  })
})
