import type { Bone } from 'three'
import { RUNNER } from './runner.config'
import { Spring } from './spring'

const { gain, max, axis, spring } = RUNNER.arms

/**
 * Brazos que se levantan por la gravedad: cuanto más rápido sube o baja el
 * personaje (caída, vuelo, salto), más se abren hacia arriba. Se suma a la
 * animación de carrera después del mixer, como el bamboleo de la cabeza.
 */
export class ArmLift {
  private readonly spring = new Spring(spring[0], spring[1])
  private prevY: number | null = null

  constructor(
    private readonly left: Bone | undefined,
    private readonly right: Bone | undefined,
  ) {}

  /** `y`: altura del personaje en el mundo. Devuelve el ángulo aplicado. */
  step(y: number, dt: number): number {
    const vy = dt > 0 && this.prevY !== null ? (y - this.prevY) / dt : 0
    this.prevY = y
    const angle = this.spring.step(Math.min(Math.abs(vy) * gain, max), dt)
    if (this.left) this.left.rotation[axis] += angle
    if (this.right) this.right.rotation[axis] -= angle
    return angle
  }
}
