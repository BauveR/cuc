import type { Bone } from 'three'
import { ARM_AXIS, childBone, posed, type PosedBone } from './bonePose'
import { GESTURES } from './gestures.config'
import { Spring } from './spring'

const { gain, max, hang, hangGain, flutter, blend, spring } = GESTURES.arms

interface Arm {
  readonly upper: PosedBone
  readonly fore: PosedBone | null
  /** Sentido del giro que abre el brazo hacia fuera (verificado con el GLB). */
  readonly side: 1 | -1
}

const arm = (bone: Bone | undefined, side: 1 | -1): Arm | null => {
  const upper = posed(bone)
  return upper && { upper, fore: posed(childBone(bone)), side }
}

/**
 * Brazos movidos por el aire, según la velocidad vertical (con signo: los
 * saltos de altura al cambiar de sección no los disparan):
 * - Cayendo (vy < 0): se abren hacia arriba, con un aleteo leve.
 * - Subiendo (abducción, despegue del salto): cuelgan pegados al cuerpo.
 * No se suma a la carrera (congelada a media zancada daba brazos
 * asimétricos): mezcla hacia reposo + apertura simétrica (PosedBone), más
 * cuanto más actúa el aire. Muelle amortiguado y topes: al aterrizar bajan
 * sin cruzarse por dentro del cuerpo.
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
    const air = Math.max(0, angle) / max
    for (const { upper, fore, side } of this.arms) {
      const wave = Math.sin(this.time * 17 + (side < 0 ? 0 : 1.9)) * flutter * air
      upper.blend(weight, [ARM_AXIS, side * (angle + wave)])
      fore?.blend(weight)
    }
    return angle
  }
}
