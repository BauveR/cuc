import { describe, expect, it } from 'vitest'
import { Bone, Group, Vector3 } from 'three'
import { readSkeleton } from './wormRig'

/** Rig como el del GLB: base (girada) → seg_00 → seg_01 → seg_02, tramos en y. */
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
  return root
}

describe('readSkeleton', () => {
  it('lee las longitudes de la cadena (el último tramo repite el anterior)', () => {
    expect(readSkeleton(rig()).lengths).toEqual([0.05, 0.0875, 0.0875, 0.0875])
  })

  it('devuelve la pose del modelo: huesos + punta', () => {
    const { rest } = readSkeleton(rig())
    expect(rest).toHaveLength(5)
    expect(rest[0]?.y).toBeCloseTo(0)
    expect(rest.at(-1)?.y).toBeCloseTo(0.3125)
  })

  it('sin esqueleto, cadena vacía', () => {
    expect(readSkeleton(new Group()).rest).toEqual([])
  })
})
