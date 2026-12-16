import { Quaternion, Vector3, type Bone } from 'three'

/** Eje de apertura de los brazos (frontal), verificado con el GLB. */
export const ARM_AXIS = new Vector3(0, 0, 1)
export type Turn = readonly [axis: Vector3, angle: number]

const turn = new Quaternion()
const target = new Quaternion()

export const childBone = (bone: Bone | undefined): Bone | undefined =>
  bone?.children.find((c): c is Bone => (c as Bone).isBone)

/**
 * Hueso con su pose de reposo del GLB (brazos colgando). Las poses
 * procedurales (saludo, brazos al aire…) se construyen como reposo × giros y
 * se mezclan sobre la animación con un peso: así no dependen del fotograma
 * de la carrera en el que esté. Se aplica después del mixer.
 */
export class PosedBone {
  readonly rest: Quaternion

  constructor(readonly bone: Bone) {
    this.rest = bone.quaternion.clone()
  }

  /** Mezcla (slerp, `weight` 0…1) la pose actual hacia reposo × giros. */
  blend(weight: number, ...turns: readonly Turn[]): void {
    if (weight <= 0) return
    target.copy(this.rest)
    for (const [axis, angle] of turns) target.multiply(turn.setFromAxisAngle(axis, angle))
    this.blendTo(weight, target)
  }

  /** Mezcla hacia una orientación fija (p. ej. la calculada con `aim`). */
  blendTo(weight: number, q: Quaternion): void {
    if (weight > 0) this.bone.quaternion.slerp(q, Math.min(1, weight))
  }
}

const UP = new Vector3(0, 1, 0)
const from = new Vector3()
const to = new Vector3()

/**
 * Orientación que apunta el hueso (su eje y) hacia `dir`, dada en el marco
 * del cuerpo (+x izquierda del personaje, +y arriba, +z hacia delante).
 * `parent`: orientación ya calculada del hueso padre (antebrazo → brazo).
 */
export const aim = (rest: Quaternion, dir: readonly [number, number, number], parent?: Quaternion): Quaternion => {
  to.set(...dir).normalize()
  if (parent) to.applyQuaternion(parent.clone().invert())
  from.copy(UP).applyQuaternion(rest)
  return new Quaternion().setFromUnitVectors(from, to).multiply(rest)
}

export const posed = (bone: Bone | undefined): PosedBone | null => (bone ? new PosedBone(bone) : null)

/**
 * Con la carrera parada, el mixer solo reescribe un hueso si su valor animado
 * cambia: los giros procedurales (saludo, brazos, cabeza) se quedarían
 * pegados. `restore()` antes de mixer.update devuelve cada hueso a su valor
 * animado del frame anterior; `save()` justo después lo guarda.
 */
export const restorable = (bones: readonly (Bone | undefined)[]) => {
  const list = bones.filter((b): b is Bone => b !== undefined)
  const saved = list.map((b) => b.quaternion.clone())
  return {
    restore: () => list.forEach((b, i) => b.quaternion.copy(saved[i] as Quaternion)),
    save: () => list.forEach((b, i) => (saved[i] as Quaternion).copy(b.quaternion)),
  }
}
