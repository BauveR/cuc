import { describe, expect, it } from 'vitest'
import { Bone } from 'three'
import { ArmLift } from './arms'
import { RUNNER } from './runner.config'

const DT = 1 / 60
const { axis, max } = RUNNER.arms

describe('ArmLift', () => {
  it('quieto: los brazos no se mueven', () => {
    const [left, right] = [new Bone(), new Bone()]
    const arms = new ArmLift(left, right)
    for (let i = 0; i < 30; i++) arms.step(0, DT)
    expect(left.rotation[axis]).toBe(0)
    expect(right.rotation[axis]).toBe(0)
  })

  it('al caer se levantan, en espejo y con tope', () => {
    const arms = new ArmLift(new Bone(), new Bone())
    let angle = 0
    let y = 3
    for (let i = 0; i < 40; i++) {
      y -= 8 * DT // cae a 8 u/s
      angle = arms.step(y, DT)
    }
    expect(angle).toBeGreaterThan(0.5)
    expect(angle).toBeLessThan(max * 1.3) // el muelle puede pasarse un poco
  })

  it('aplica el ángulo con signo opuesto a cada brazo (sin huesos, no falla)', () => {
    const [left, right] = [new Bone(), new Bone()]
    const arms = new ArmLift(left, right)
    arms.step(0, DT)
    const angle = arms.step(-0.2, DT)
    expect(left.rotation[axis]).toBeCloseTo(angle)
    expect(right.rotation[axis]).toBeCloseTo(-angle)
    expect(() => new ArmLift(undefined, undefined).step(1, DT)).not.toThrow()
  })
})
