import { Vector3, type Bone, type Object3D } from 'three'
import type { Point } from './wormChain'

export interface WormSkeleton {
  /** Longitud de cada tramo (hueso → hijo); el último repite el anterior. */
  readonly lengths: number[]
  /** Puntos de la pose del modelo (huesos + punta): la forma con la que se presenta. */
  readonly rest: Point[]
}

const firstBone = (o: Object3D | undefined): Bone | undefined =>
  o?.children.find((c): c is Bone => (c as Bone).isBone)

/**
 * Lee el esqueleto de lombriz.glb (base → seg_00 → … → seg_13): de él salen
 * la forma inicial y las longitudes de la cadena. El cuerpo no es la malla
 * del GLB (tenía anillos y bultos en las articulaciones) sino un tubo liso
 * generado (WormTube) que sigue la cadena.
 */
export const readSkeleton = (root: Object3D): WormSkeleton => {
  const bones: Bone[] = []
  for (let bone = root.getObjectByName('base') as Bone | undefined; bone; bone = firstBone(bone)) bones.push(bone)
  const lens = bones.slice(1).map((b) => b.position.length())
  const lengths = [...lens, lens.at(-1) ?? 0.08]
  root.updateMatrixWorld(true)
  const last = bones.at(-1)
  const tip = last ? [last.localToWorld(new Vector3(0, lengths.at(-1) ?? 0, 0))] : []
  const rest = [...bones.map((b) => b.getWorldPosition(new Vector3())), ...tip].map(({ x, y, z }) => ({ x, y, z }))
  return { lengths, rest }
}
