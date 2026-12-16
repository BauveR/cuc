import type { Bone } from 'three'
import { ARM_AXIS, childBone, posed } from './bonePose'
import { GESTURES } from './gestures.config'

const { delay, raise, hold, lower, upper: UP, bend, swing, rate } = GESTURES.wave
const TOTAL = raise + hold + lower
/** Brazo derecho: el giro positivo lo abre hacia fuera (ver arms.ts). */
const SIDE = 1

const ease = (x: number) => {
  const t = Math.min(1, Math.max(0, x))
  return t * t * (3 - 2 * t)
}

/**
 * Saludo con la mano derecha: sube el brazo, el antebrazo va y viene, y
 * baja. `start()` lo programa (tras `delay`, para que la cortinilla ya se
 * haya ido); sin animación (dt = 0) no avanza.
 */
export class Wave {
  private readonly upper
  private readonly fore
  private t = Infinity

  constructor(right: Bone | undefined) {
    this.upper = posed(right)
    this.fore = posed(childBone(right))
  }

  start(): void {
    this.t = -delay
  }

  get active(): boolean {
    return this.t >= 0 && this.t <= TOTAL
  }

  /** Devuelve el peso del saludo (0 = nada). */
  step(dt: number): number {
    this.t += dt
    if (!this.active) return 0
    const weight = ease(this.t / raise) * ease((TOTAL - this.t) / lower)
    this.upper?.blend(weight, [ARM_AXIS, SIDE * UP])
    this.fore?.blend(weight, [ARM_AXIS, SIDE * (bend + Math.sin((this.t - raise) * rate) * swing)])
    return weight
  }
}
