import { describe, expect, it } from 'vitest'
import { AnimationClip, AnimationMixer, Bone, Group, QuaternionKeyframeTrack } from 'three'
import { ARM_AXIS, PosedBone, restorable } from './bonePose'

/** Clip de un hueso con la carrera parada (timeScale 0): el mixer no reescribe si no cambia. */
const frozenRig = () => {
  const bone = new Bone()
  bone.name = 'arm'
  const root = new Group().add(bone)
  const track = new QuaternionKeyframeTrack('arm.quaternion', [0, 1], [0, 0, 0, 1, 0, 0, 0, 1])
  const mixer = new AnimationMixer(root)
  const action = mixer.clipAction(new AnimationClip('Run', 1, [track]))
  action.play()
  action.timeScale = 0
  return { bone, mixer }
}

describe('PosedBone / restorable', () => {
  it('sin restaurar, el giro procedural se queda pegado (por qué existe restorable)', () => {
    const { bone, mixer } = frozenRig()
    mixer.update(1 / 60)
    new PosedBone(bone).blend(1, [ARM_AXIS, 1])
    mixer.update(1 / 60)
    expect(bone.rotation.z).toBeCloseTo(1)
  })

  it('con restore/save, el hueso vuelve a la animación cuando acaba el gesto', () => {
    const { bone, mixer } = frozenRig()
    const touched = restorable([bone, undefined])
    const update = () => {
      touched.restore()
      mixer.update(1 / 60)
      touched.save()
    }
    update()
    new PosedBone(bone).blend(1, [ARM_AXIS, 1])
    expect(bone.rotation.z).toBeCloseTo(1)
    update()
    expect(bone.rotation.z).toBeCloseTo(0)
  })

  it('peso 0 no toca el hueso', () => {
    const bone = new Bone()
    new PosedBone(bone).blend(0, [ARM_AXIS, 1])
    expect(bone.rotation.z).toBe(0)
  })
})
