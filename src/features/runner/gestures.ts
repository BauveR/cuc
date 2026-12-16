import type { Bone } from 'three'
import { ArmLift } from './arms'
import { Wave } from './wave'

/**
 * Gestos de los brazos encima de la carrera, en orden: saludo (al cargar) y
 * brazos movidos por el aire (caída/abducción), que manda sobre el resto.
 */
export class ArmGestures {
  private readonly wave: Wave
  private readonly lift: ArmLift

  constructor(left: Bone | undefined, right: Bone | undefined) {
    this.wave = new Wave(right)
    this.lift = new ArmLift(left, right)
  }

  /** Saluda con la mano derecha (al terminar la cortinilla). */
  greet(): void {
    this.wave.start()
  }

  step(vy: number, dt: number): void {
    this.wave.step(dt)
    this.lift.step(vy, dt)
  }
}
