import type { Bone } from 'three'
import { ArmLift } from './arms'
import { Think } from './think'
import { Wave } from './wave'

/**
 * Gestos encima de la carrera, en orden: saludo (al cargar), pose pensativa
 * (quieto en Servicios) y brazos movidos por el aire (caída/abducción), que
 * manda sobre el resto.
 */
export class ArmGestures {
  private readonly wave: Wave
  private readonly think: Think
  private readonly lift: ArmLift

  constructor(left: Bone | undefined, right: Bone | undefined, head?: Bone) {
    this.wave = new Wave(right)
    this.think = new Think(left, right, head)
    this.lift = new ArmLift(left, right)
  }

  /** Saluda con la mano derecha (al terminar la cortinilla). */
  greet(): void {
    this.wave.start()
  }

  /** `vy`: velocidad vertical; `thinking`: quieto en Servicios. */
  step(vy: number, dt: number, thinking = false): void {
    this.wave.step(dt)
    this.think.step(thinking, dt)
    this.lift.step(vy, dt)
  }
}
