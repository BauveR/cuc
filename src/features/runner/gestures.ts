import type { Bone } from 'three'
import { FloatLimbs, type Drift } from './floatLimbs'
import { Wave } from './wave'

/**
 * Gestos encima de la animación: brazos y piernas sueltos al flotar
 * (FloatLimbs) y, encima, el saludo al cargar (Wave).
 */
export class ArmGestures {
  private readonly wave: Wave
  private readonly limbs: FloatLimbs

  constructor(left: Bone | undefined, right: Bone | undefined, legs: readonly (Bone | undefined)[] = []) {
    this.wave = new Wave(right)
    this.limbs = new FloatLimbs([left, right], [legs[0], legs[1]])
  }

  /** Saluda con la mano derecha (al terminar la cortinilla). */
  greet(): void {
    this.wave.start()
  }

  /** `drift`: velocidad flotando (null = quieto, sin pose de flotar). */
  step(drift: Drift | null, dt: number): void {
    this.limbs.step(drift, dt)
    this.wave.step(dt)
  }
}
