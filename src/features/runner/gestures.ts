import type { Bone } from 'three'
import { ArmLift } from './arms'
import { FloatLimbs, type Drift } from './floatLimbs'
import { Think } from './think'
import { Wave } from './wave'

/**
 * Gestos encima de la carrera, en orden: saludo (al cargar), pose pensativa,
 * brazos movidos por el aire (caída/abducción) y, flotando, brazos y piernas
 * sueltos (FloatLimbs), que mandan sobre el resto.
 */
export class ArmGestures {
  private readonly wave: Wave
  private readonly think: Think
  private readonly lift: ArmLift
  private readonly limbs: FloatLimbs

  constructor(left: Bone | undefined, right: Bone | undefined, head?: Bone, legs: readonly (Bone | undefined)[] = []) {
    this.wave = new Wave(right)
    this.think = new Think(left, right, head)
    this.lift = new ArmLift(left, right)
    this.limbs = new FloatLimbs([left, right], [legs[0], legs[1]])
  }

  /** Saluda con la mano derecha (al terminar la cortinilla). */
  greet(): void {
    this.wave.start()
  }

  /** `vy`: velocidad vertical; `thinking`: pose pensativa; `drift`: flotando (brazos y piernas sueltos). */
  step(vy: number, dt: number, thinking = false, drift: Drift | null = null): void {
    this.wave.step(dt)
    this.think.step(thinking, dt)
    this.lift.step(vy, dt)
    this.limbs.step(drift, dt)
  }
}
