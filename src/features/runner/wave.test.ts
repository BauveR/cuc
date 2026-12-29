import { describe, expect, it } from 'vitest'
import { Bone } from 'three'
import { ArmGestures } from './gestures'
import { GESTURES } from './gestures.config'
import { Wave } from './wave'

const DT = 1 / 60
const { delay, raise, hold, lower, upper } = GESTURES.wave

const rig = () => {
  const [arm, fore] = [new Bone(), new Bone()]
  arm.add(fore)
  return { arm, fore }
}
const advance = (wave: Wave, seconds: number) => {
  let weight = 0
  for (let t = 0; t < seconds; t += DT) weight = wave.step(DT)
  return weight
}

describe('Wave (saludo)', () => {
  it('sin start() no hace nada', () => {
    const { arm } = rig()
    expect(advance(new Wave(arm), 2)).toBe(0)
    expect(arm.rotation.z).toBe(0)
  })

  it('espera a la cortinilla, sube el brazo y agita el antebrazo', () => {
    const { arm, fore } = rig()
    const wave = new Wave(arm)
    wave.start()
    expect(advance(wave, delay - 0.05)).toBe(0)
    expect(advance(wave, 0.05 + raise + 0.1)).toBeCloseTo(1)
    expect(arm.rotation.z).toBeCloseTo(upper, 1)
    const angles = Array.from({ length: 30 }, () => (wave.step(DT), fore.rotation.z))
    expect(Math.max(...angles) - Math.min(...angles)).toBeGreaterThan(0.3)
  })

  it('termina y deja de tocar los huesos; dt = 0 no avanza', () => {
    const { arm } = rig()
    const wave = new Wave(arm)
    wave.start()
    advance(wave, delay + raise + hold + lower + 0.1)
    expect(wave.active).toBe(false)
    const frozen = new Wave(arm)
    frozen.start()
    for (let i = 0; i < 100; i++) frozen.step(0)
    expect(frozen.active).toBe(false)
  })

  it('ArmGestures: greet() saluda con el brazo derecho; el izquierdo no se mueve', () => {
    const [left, right] = [rig().arm, rig().arm]
    const arms = new ArmGestures(left, right)
    arms.greet()
    for (let t = 0; t < delay + raise + 0.2; t += DT) arms.step(null, DT)
    expect(right.rotation.z).toBeGreaterThan(1)
    expect(left.rotation.z).toBe(0)
  })
})
