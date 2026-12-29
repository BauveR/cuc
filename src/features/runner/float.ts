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
const TAU = Math.PI * 2

/**
 * Gravedad cero: un muelle con poco rozamiento lleva al personaje hacia el
 * objetivo (se pasa un poco y vuelve, sin frenar en seco), con una deriva
 * lenta que nunca lo deja quieto del todo. Gira sobre su eje sin parar (más
 * deprisa al moverse) y se inclina con la velocidad. `settle`: vuelve a estar
 * derecho y de frente (para posarse en el hero). Sin three: se testea sola.
 */
export class SpaceFloat {
  x = 0
  y = 0
  vx = 0
  vy = 0
  /** Al posarse: ya sobre su sitio, bajando; `arrived`: ha tocado el suelo. */
  descending = false
  arrived = false
  private spin = 0
  private spinV: number = F.spin
  private time = 0
  private readonly pitch = new Spring(20, 4)
  private readonly roll = new Spring(20, 4)

  /** Entra desde (x, y) bajando despacio y girando algo más rápido. */
  enter(x: number, y: number): void {
    Object.assign(this, { x, y, vx: 0, vy: -F.enter, spinV: F.spin * 3 })
  }

  /** Sin animación: directamente en (x, y), derecho. */
  place(x: number, y: number): void {
    Object.assign(this, { x, y, vx: 0, vy: 0, spin: 0, descending: false })
  }

  step(tx: number, ty: number, dt: number, settle = false): FloatPose {
    this.time += dt
    const t = this.time
    // Al posarse: primero sobre su sitio (`hover`), luego baja frenando hasta tocar el suelo.
    if (settle && !this.descending) this.descending = Math.hypot(tx - this.x, ty + F.hover - this.y) < 0.1
    if (!settle) this.descending = false
    const gy = settle && !this.descending ? ty + F.hover : ty
    const drift = settle ? 0 : F.bob
    const [pull, drag] = settle ? [F.settlePull, F.settleDrag] : [F.pull, F.drag]
    const ax = (tx + Math.sin(t * 0.37) * drift - this.x) * pull - this.vx * drag
    const ay = (gy + Math.sin(t * 0.53 + 1) * drift - this.y) * pull - this.vy * drag
    this.vx += ax * dt
    this.vy += ay * dt
    const speed = Math.hypot(this.vx, this.vy)
    if (speed > F.maxSpeed) {
      this.vx *= F.maxSpeed / speed
      this.vy *= F.maxSpeed / speed
    }
    this.x += this.vx * dt
    this.y += this.vy * dt
    this.arrived = this.descending && Math.hypot(tx - this.x, ty - this.y) < F.arrive
    if (settle) {
      // De frente: la vuelta entera más cercana.
      this.spin += (Math.round(this.spin / TAU) * TAU - this.spin) * Math.min(1, dt * 3)
      this.spinV = 0
    } else {
      const goal = F.spin + Math.min(speed, F.maxSpeed) * F.spinGain
      this.spinV += (goal - this.spinV) * Math.min(1, dt * 1.5)
      this.spin += this.spinV * dt
    }
    const sway = settle ? 0 : 1
    const rotZ = this.roll.step((-this.vx * F.tilt + Math.sin(t * 0.7) * 0.2) * sway, dt)
    const rotX = this.pitch.step((this.vy * F.tilt * 0.6 + Math.sin(t * 0.45) * 0.12) * sway, dt)
    const { x, y, vx, vy, spin } = this
    return { x, y, vx, vy, rotX, rotY: spin, rotZ }
  }
}
