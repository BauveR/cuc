import { WORM } from './worm.config'
import { settle } from './plateSurface'
import type { Point } from './wormPoint'

const { gravity, drag, friction, bounce, depth } = WORM.fall
/** Velocidad máxima (u/s): por encima de la de caída (~6), para que los choques no lo lancen fuera. */
const MAX_SPEED = 9
/** Por debajo de esta velocidad lateral (u/s) al tocar, se agarra (rozamiento estático). */
const STICK = 0.35

/**
 * Un corazón para la física: espera flotando encima del bowl y, en su paso,
 * cae como la lombriz (esfera Verlet: misma gravedad), rebota blando y
 * resbala hacia el fondo. La forma y el giro los
 * pone la vista (heartsView). Sin three: se testea sola.
 */
export class HeartBody {
  readonly p: Point = { x: 0, y: -10, z: 0 }
  private readonly q: Point = { ...this.p }
  dropped = false
  /** Esperando su paso: flota de frente encima del bowl (como la lombriz antes de caer). */
  presented = false
  /** Ya ha tocado el bowl (se coloca). */
  landed = false
  /** Impacto más fuerte desde la última lectura (para el boing y el temblor). */
  impact = 0
  /** Temblor extra pedido desde fuera (el cursor lo toca o lo arrastra); lo consume la vista. */
  jiggle = 0
  /** Límite lateral (|x|), el mismo que la lombriz. */
  xLimit = Infinity
  /** Cogido con el cursor: se queda donde diga. */
  private held: Point | null = null
  /** Posado y casi quieto: se agarra al cristal. */
  private stuck = false
  private lastDt = 1 / 120

  constructor(readonly radius: number) {}

  /** Aparece flotando en `at`, esperando su paso. */
  present(at: Point): void {
    Object.assign(this.p, at)
    Object.assign(this.q, at)
    this.presented = true
  }

  /** Empieza a caer desde donde flota (o desde `at`). */
  drop(at?: Point): void {
    if (at) this.present(at)
    Object.assign(this.q, this.p)
    Object.assign(this, { presented: false, dropped: true })
  }

  /** Cogerlo y llevarlo a `at` (null = soltarlo: sigue con su velocidad, limitada a `throwSpeed`). */
  pin(at: Point | null, throwSpeed = MAX_SPEED): void {
    this.held = at && { ...at }
    if (at) return
    const v = Math.hypot(this.p.x - this.q.x, this.p.y - this.q.y, this.p.z - this.q.z) / this.lastDt
    if (v <= throwSpeed) return
    const k = throwSpeed / v
    const { p, q } = this
    Object.assign(q, { x: p.x - (p.x - q.x) * k, y: p.y - (p.y - q.y) * k, z: p.z - (p.z - q.z) * k })
  }

  /** Empujarlo (u/s) —el cursor que pasa cerca—. */
  push(vx: number, vz: number, dt: number): void {
    Object.assign(this.q, { x: this.q.x - vx * dt, z: this.q.z - vz * dt })
  }

  step(dt: number): number {
    if (!this.dropped) return 0
    this.lastDt = dt
    const { p, q } = this
    const v = [(p.x - q.x) * drag, (p.y - q.y) * drag - gravity * dt * dt, (p.z - q.z) * drag]
    const k = Math.min(1, (MAX_SPEED * dt) / (Math.hypot(...v) || 1))
    const [vx, vy, vz] = v.map((c) => c * k) as [number, number, number]
    Object.assign(q, p)
    const x = Math.min(this.xLimit, Math.max(-this.xLimit, p.x + vx))
    Object.assign(p, { x, y: p.y + vy, z: Math.min(depth[1], Math.max(depth[0], p.z + vz)) })
    if (this.held) Object.assign(p, this.held)
    // Agarre (rozamiento estático): posado y despacio, no resbala por la curva como algo ligero.
    this.stuck = this.landed && !this.held && Math.hypot(vx, vz) / dt < STICK
    if (!this.ground()) return 0
    const hit = -vy / Math.max(dt, 1e-6)
    this.impact = Math.max(this.impact, hit)
    this.landed = true
    q.y = p.y + vy * bounce
    q.x = this.stuck ? p.x : p.x - vx * friction
    q.z = this.stuck ? p.z : p.z - vz * friction
    return hit
  }

  /** Lo mantiene sobre el bowl: agarrado, solo sube; si no, sale por la normal (resbala). */
  ground(): boolean {
    return settle(this.p, this.radius, undefined, this.stuck)
  }
}
