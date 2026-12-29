import { describe, expect, it } from 'vitest'
import { Bone } from 'three'
import { FloatLimbs } from './floatLimbs'

const limb = (name: string) => {
  const bone = Object.assign(new Bone(), { name })
  bone.add(Object.assign(new Bone(), { name: `${name}-child` }))
  return bone
}

describe('FloatLimbs', () => {
  it('flotando mueve brazos y piernas; de pie no los toca', () => {
    const arms = [limb('armL'), limb('armR')] as const
    const legs = [limb('thighL'), limb('thighR')] as const
    const limbs = new FloatLimbs(arms, legs)
    expect(limbs.step(null, 0)).toBe(0)
    expect(legs[0].quaternion.w).toBe(1) // en reposo
    expect(limbs.step({ vx: 0, vy: 0 }, 0)).toBe(1)
    expect(arms[0].quaternion.w).toBeLessThan(0.999)
    expect(legs[1].quaternion.w).toBeLessThan(0.999)
  })

  it('entra y sale con suavidad', () => {
    const limbs = new FloatLimbs([limb('a'), limb('b')], [limb('c'), limb('d')])
    const first = limbs.step({ vx: 0, vy: 0 }, 1 / 60)
    expect(first).toBeGreaterThan(0)
    expect(first).toBeLessThan(0.1)
    let w = first
    for (let i = 0; i < 120; i++) w = limbs.step({ vx: 0, vy: 0 }, 1 / 60)
    expect(w).toBeCloseTo(1, 2)
    expect(limbs.step(null, 1 / 60)).toBeLessThan(w)
  })
})
