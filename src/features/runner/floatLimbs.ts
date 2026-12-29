import { Vector3, type Bone } from 'three'
import { ARM_AXIS, childBone, posed, type PosedBone, type Turn } from './bonePose'
import { GESTURES } from './gestures.config'

const { arms: A, legs: L, rate } = GESTURES.float
const X = new Vector3(1, 0, 0)

/** Velocidad flotando (u/s): las extremidades se quedan atrás al moverse. */
export interface Drift {
  readonly vx: number
  readonly vy: number
}

type Part = { readonly bone: PosedBone; readonly turns: (t: number, d: Drift) => Turn[] }

/** Dos senos de periodo distinto: un vaivén lento que no se repite a la vista. */
const sway = (t: number, f: number, phase: number) => Math.sin(t * f + phase) * 0.65 + Math.sin(t * f * 1.73 + phase * 2.1) * 0.35

/** Brazo (side −1 izquierdo, 1 derecho): abierto y a la deriva, más arriba al bajar. */
const armParts = (bone: Bone | undefined, side: 1 | -1, phase: number): Part[] => {
  const upper = posed(bone)
  const fore = posed(childBone(bone))
  const parts: Part[] = []
  if (upper) {
    parts.push({
      bone: upper,
      turns: (t, d) => [
        [ARM_AXIS, side * (A.open + sway(t, A.rate, phase) * A.openSway - d.vy * A.drag)],
        [X, sway(t, A.rate * 0.8, phase + 1) * A.swing],
      ],
    })
  }
  if (fore) parts.push({ bone: fore, turns: (t) => [[X, A.bend + sway(t, A.rate * 1.2, phase + 2) * A.bendSway]] })
  return parts
}

/** Pierna: muslo y rodilla sueltos, cada pierna a su ritmo (no alternan como al andar). */
const legParts = (bone: Bone | undefined, side: 1 | -1, phase: number): Part[] => {
  const thigh = posed(bone)
  const shin = posed(childBone(bone))
  const parts: Part[] = []
  if (thigh) {
    parts.push({
      bone: thigh,
      turns: (t, d) => [
        [X, L.lift + sway(t, L.rate, phase) * L.swing + d.vy * L.drag],
        [ARM_AXIS, side * (L.spread + sway(t, L.rate * 0.7, phase + 3) * L.spread)],
      ],
    })
  }
  if (shin) parts.push({ bone: shin, turns: (t) => [[X, L.bend + sway(t, L.rate * 1.1, phase + 1.5) * L.bendSway]] })
  return parts
}

/**
 * Gravedad cero: brazos y piernas sueltos, con vaivenes lentos e
 * independientes, en vez de la carrera. Se mezcla sobre la animación con un
 * peso que entra al flotar y sale al posarse (sin animación, al instante).
 */
export class FloatLimbs {
  private readonly parts: Part[]
  private weight = 0
  private time = 0

  constructor(arms: readonly [Bone | undefined, Bone | undefined], legs: readonly [Bone | undefined, Bone | undefined]) {
    this.parts = [
      ...armParts(arms[0], -1, 0),
      ...armParts(arms[1], 1, 2.4),
      ...legParts(legs[0], -1, 1.1),
      ...legParts(legs[1], 1, 3.7),
    ]
  }

  /** `drift`: flotando a esa velocidad; null = de pie. Devuelve el peso (0…1). */
  step(drift: Drift | null, dt: number): number {
    this.time += dt
    const goal = drift ? 1 : 0
    this.weight = dt === 0 ? goal : this.weight + (goal - this.weight) * Math.min(1, dt * rate)
    const d = drift ?? { vx: 0, vy: 0 }
    const w = this.weight * this.weight * (3 - 2 * this.weight)
    for (const { bone, turns } of this.parts) bone.blend(w, ...turns(this.time, d))
    return w
  }
}
