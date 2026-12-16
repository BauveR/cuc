import { describe, expect, it } from 'vitest'
import { Bone, Group, Vector3 } from 'three'
import { WormRig } from './wormRig'
import type { Point } from './wormChain'

/** Rig como el del GLB: base → seg_00 → seg_01 → seg_02, tramos en y. */
const rig = () => {
  const root = new Group()
  const base = new Bone()
  base.name = 'base'
  base.quaternion.setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 2) // como en lombriz.glb
  root.add(base)
  let parent = base
  for (const len of [0.05, 0.0875, 0.0875]) {
    const b = new Bone()
    b.position.set(0, len, 0)
    parent.add(b)
    parent = b
  }
  return { root, base }
}

describe('WormRig', () => {
  it('lee la cadena y sus longitudes (el último tramo repite el anterior)', () => {
    const r = new WormRig(rig().root)
    expect(r.bones).toHaveLength(4)
    expect(r.lengths).toEqual([0.05, 0.0875, 0.0875, 0.0875])
    // Pose del modelo: huesos + punta, en recto hacia arriba (0 → 0.05 → … → 0.3125).
    expect(r.rest).toHaveLength(5)
    expect(r.rest.at(-1)?.y).toBeCloseTo(0.3125)
  })

  it('pone cada hueso en su punto: tumbada en zigzag sobre el suelo', () => {
    const { root } = rig()
    const r = new WormRig(root)
    const pts: Point[] = [
      { x: 0, y: 0.05, z: 0 },
      { x: 0.05, y: 0.05, z: 0 },
      { x: 0.11, y: 0.05, z: 0.06 },
      { x: 0.17, y: 0.05, z: 0 },
      { x: 0.25, y: 0.05, z: 0 },
    ]
    r.pose(pts)
    root.updateMatrixWorld(true)
    r.bones.forEach((bone, i) => {
      const at = bone.getWorldPosition(new Vector3())
      const p = pts[i] as Point
      expect(at.distanceTo(new Vector3(p.x, p.y, p.z))).toBeLessThan(0.01)
    })
  })
})
