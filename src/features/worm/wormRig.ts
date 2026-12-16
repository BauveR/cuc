import { Quaternion, Vector3, type Bone, type Object3D } from 'three'
import type { Point } from './wormChain'

const Y = new Vector3(0, 1, 0)
const dir = new Vector3()
const turn = new Quaternion()
const parentQ = new Quaternion()
const inverse = new Quaternion()

const firstBone = (o: Object3D | undefined): Bone | undefined =>
  o?.children.find((c): c is Bone => (c as Bone).isBone)

/**
 * Esqueleto de la lombriz (base → seg_00 → … → seg_13) movido por la
 * cadena: la base va al primer punto y cada hueso apunta (su eje y) al
 * siguiente. Sin giro propio (cuerpo redondo: no se nota). Trabaja en el
 * espacio del rig (Lombriz_Rig, sin transformación).
 */
export class WormRig {
  readonly bones: Bone[] = []
  /** Longitud de cada tramo (hueso → hijo); el último repite el anterior. */
  readonly lengths: number[]
  /** Puntos de la pose del modelo (huesos + punta), en el espacio del rig. */
  readonly rest: Point[]

  constructor(root: Object3D) {
    let bone = root.getObjectByName('base') as Bone | undefined
    while (bone) {
      this.bones.push(bone)
      bone = firstBone(bone)
    }
    const lens = this.bones.slice(1).map((b) => b.position.length())
    this.lengths = [...lens, lens.at(-1) ?? 0.08]
    root.updateMatrixWorld(true)
    const last = this.bones.at(-1)
    const tip = last ? [last.localToWorld(new Vector3(0, this.lengths.at(-1) ?? 0, 0))] : []
    this.rest = [...this.bones.map((b) => b.getWorldPosition(new Vector3())), ...tip].map(({ x, y, z }) => ({ x, y, z }))
  }

  pose(points: readonly Point[]): void {
    const [base] = this.bones
    const p0 = points[0]
    if (!base || !p0) return
    base.position.set(p0.x, p0.y, p0.z)
    parentQ.identity()
    this.bones.forEach((bone, i) => {
      const a = points[i]
      const b = points[i + 1]
      if (!a || !b) return
      dir.set(b.x - a.x, b.y - a.y, b.z - a.z).normalize()
      dir.applyQuaternion(inverse.copy(parentQ).invert())
      bone.quaternion.copy(turn.setFromUnitVectors(Y, dir))
      parentQ.multiply(bone.quaternion)
    })
  }
}
