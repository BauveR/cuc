import { describe, expect, it } from 'vitest'
import { Bone, Vector3 } from 'three'
import { ArmLift } from './arms'
import { GESTURES } from './gestures.config'

const DT = 1 / 60
const { max, hang } = GESTURES.arms

const run = (arms: ArmLift, vy: number, frames: number) => {
  let angle = 0
  for (let i = 0; i < frames; i++) angle = arms.step(vy, DT)
  return angle
}

describe('ArmLift', () => {
  it('quieto: los brazos no se mueven', () => {
    const [left, right] = [new Bone(), new Bone()]
    const arms = new ArmLift(left, right)
    run(arms, 0, 30)
    expect(left.rotation.z).toBe(0)
    expect(right.rotation.z).toBe(0)
  })

  it('al caer se levantan, con tope', () => {
    const angle = run(new ArmLift(new Bone(), new Bone()), -8, 40)
    expect(angle).toBeGreaterThan(0.5)
    expect(angle).toBeLessThanOrEqual(max)
  })

  it('al subir (abducción) cuelgan pegados al cuerpo, sin pasar del tope', () => {
    const angle = run(new ArmLift(new Bone(), new Bone()), 12, 60)
    expect(angle).toBeLessThan(0)
    expect(angle).toBeGreaterThanOrEqual(-hang)
  })

  it('al aterrizar bajan sin cruzarse por dentro del cuerpo', () => {
    const arms = new ArmLift(new Bone(), new Bone())
    run(arms, -10, 40)
    let lowest = Infinity
    for (let i = 0; i < 120; i++) lowest = Math.min(lowest, arms.step(0, DT))
    expect(lowest).toBeGreaterThanOrEqual(-hang)
    expect(Math.abs(arms.step(0, DT))).toBeLessThan(0.05)
  })

  it('cayendo: apertura simétrica aunque la carrera los dejara a media zancada', () => {
    const [left, right] = [new Bone(), new Bone()]
    const arms = new ArmLift(left, right)
    for (let i = 0; i < 40; i++) {
      left.rotation.set(0.8, 0, 0) // el mixer escribe la zancada cada frame
      right.rotation.set(-0.8, 0, 0)
      arms.step(-10, DT)
    }
    expect(left.rotation.z).toBeLessThan(-0.8)
    expect(right.rotation.z).toBeGreaterThan(0.8)
    expect(Math.abs(left.rotation.x)).toBeLessThan(0.05)
    expect(Math.abs(right.rotation.x)).toBeLessThan(0.05)
  })

  it('con la pose de reposo del GLB (colgando), cayendo abre el brazo izquierdo hacia fuera (+x)', () => {
    const left = new Bone()
    left.quaternion.set(0.982, 0.189, 0, 0).normalize() // upper_arm.L de runner.glb
    const tip = () => new Vector3(0, 1, 0).applyQuaternion(left.quaternion)
    const before = tip()
    run(new ArmLift(left, undefined), -10, 40)
    expect(tip().x).toBeGreaterThan(before.x)
    expect(tip().y).toBeGreaterThan(before.y)
  })

  it('endereza el antebrazo y no falla sin huesos', () => {
    const [left, fore] = [new Bone(), new Bone()]
    left.add(fore)
    const arms = new ArmLift(left, undefined)
    for (let i = 0; i < 40; i++) {
      fore.rotation.set(1.2, 0, 0)
      arms.step(-10, DT)
    }
    expect(Math.abs(fore.rotation.x)).toBeLessThan(0.05)
    expect(() => new ArmLift(undefined, undefined).step(1, DT)).not.toThrow()
  })
})
