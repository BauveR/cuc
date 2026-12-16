import { Quaternion, Vector3, type Bone } from 'three'
import { RUNNER } from './runner.config'
import { Spring } from './spring'

const { gain, max, hang, hangGain, flutter, blend, axis, spring } = RUNNER.arms
const AXIS = new Vector3(...axis)
const turn = new Quaternion()
const target = new Quaternion()

interface Arm {
  readonly bones: readonly Bone[]
  /** Pose de reposo (brazos colgando) de brazo y antebrazo. */
  readonly rest: readonly Quaternion[]
  /** Sentido del giro que abre el brazo hacia fuera (verificado con el GLB). */
  readonly side: 1 | -1
}

const arm = (bone: Bone | undefined, side: 1 | -1): Arm | null => {
  if (!bone) return null
  const fore = bone.children.find((c): c is Bone => (c as Bone).isBone)
  const bones = fore ? [bone, fore] : [bone]
  return { bones, rest: bones.map((b) => b.quaternion.clone()), side }
}

/**
 * Brazos movidos por el aire, según la velocidad vertical (con signo: los
 * saltos de altura al cambiar de sección no los disparan):
 * - Cayendo (vy < 0): se abren hacia arriba, con un aleteo leve.
 * - Subiendo (abducción, despegue del salto): cuelgan pegados al cuerpo.
 * No se suma a la carrera (congelada a media zancada daba brazos
 * asimétricos): mezcla la pose animada hacia reposo + apertura simétrica,
 * más cuanto más actúa el aire. Muelle amortiguado y topes: al aterrizar
 * bajan sin cruzarse por dentro del cuerpo. Se aplica tras el mixer.
 */
export class ArmLift {
  private readonly spring = new Spring(spring[0], spring[1])
  private readonly arms: Arm[]
  private time = 0

  constructor(left: Bone | undefined, right: Bone | undefined) {
    this.arms = [arm(left, -1), arm(right, 1)].filter((a) => a !== null)
  }

  /** `vy`: velocidad vertical del personaje (u/s). Devuelve el ángulo de apertura. */
  step(vy: number, dt: number): number {
    this.time += dt
    const goal = vy < 0 ? Math.min(-vy * gain, max) : -Math.min(vy * hangGain, hang)
    const angle = Math.max(-hang, Math.min(max, this.spring.step(goal, dt)))
    const weight = Math.min(1, Math.abs(angle) / blend)
    if (weight === 0) return angle
    const air = Math.max(0, angle) / max
    for (const { bones, rest, side } of this.arms) {
      const wave = Math.sin(this.time * 17 + (side < 0 ? 0 : 1.9)) * flutter * air
      bones.forEach((bone, i) => {
        target.copy(rest[i] as Quaternion)
        if (i === 0) target.multiply(turn.setFromAxisAngle(AXIS, side * (angle + wave)))
        bone.quaternion.slerp(target, weight)
      })
    }
    return angle
  }
}
