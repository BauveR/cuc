import { RUNNER } from './runner.config'
import { Spring } from './spring'

/** Pose flotando: pies (x, y) respecto al reposo de la sección, velocidad y giros. */
export interface FloatPose {
  readonly x: number
  readonly y: number
  readonly vx: number
  readonly vy: number
  /** Cabeceo, giro sobre su eje y alabeo (rad). */
  readonly rotX: number
  readonly rotY: number
  readonly rotZ: number
}

const F = RUNNER.float

/**
 * Gravedad cero: un muelle con poco rozamiento lleva al personaje hacia el
 * objetivo (se pasa un poco y vuelve, sin frenar en seco), con una deriva
 * lenta que nunca lo deja quieto del todo. Gira sobre su eje sin parar (más
 * deprisa al moverse) y se inclina con la velocidad. Sin three: se testea sola.
 */
export class SpaceFloat {
  x = 0
  y = 0
  vx = 0
  vy = 0
  private spin = 0
  private spinV: number = F.spin
  private time = 0
  private readonly pitch = new Spring(20, 4)
  private readonly roll = new Spring(20, 4)

  /** Sin animación (o al empezar): directamente en (x, y), derecho. */
  place(x: number, y: number): void {
    Object.assign(this, { x, y, vx: 0, vy: 0, spin: 0 })
  }

  /** Cambia el origen de coordenadas (otra zona) sin moverlo en pantalla. */
  shift(dy: number): void {
    this.y += dy
  }

  step(tx: number, ty: number, dt: number): FloatPose {
    this.time += dt
    const t = this.time
    const ax = (tx + Math.sin(t * 0.37) * F.bob - this.x) * F.pull - this.vx * F.drag
    const ay = (ty + Math.sin(t * 0.53 + 1) * F.bob - this.y) * F.pull - this.vy * F.drag
    this.vx += ax * dt
    this.vy += ay * dt
    const speed = Math.hypot(this.vx, this.vy)
    if (speed > F.maxSpeed) {
      this.vx *= F.maxSpeed / speed
      this.vy *= F.maxSpeed / speed
    }
    this.x += this.vx * dt
    this.y += this.vy * dt
    const goal = F.spin + Math.min(speed, F.maxSpeed) * F.spinGain
    this.spinV += (goal - this.spinV) * Math.min(1, dt * 1.5)
    this.spin += this.spinV * dt
    const rotZ = this.roll.step(-this.vx * F.tilt + Math.sin(t * 0.7) * 0.2, dt)
    const rotX = this.pitch.step(this.vy * F.tilt * 0.6 + Math.sin(t * 0.45) * 0.12, dt)
    const { x, y, vx, vy, spin } = this
    return { x, y, vx, vy, rotX, rotY: spin, rotZ }
  }
}
