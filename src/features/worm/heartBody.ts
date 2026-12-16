import { WORM } from './worm.config'
import { settle } from './plateSurface'
import type { Point } from './wormPoint'

const { gravity, drag, friction, bounce, depth } = WORM.fall
/** Velocidad máxima (u/s): los choques con la lombriz no la lanzan fuera. */
const MAX_SPEED = 5

/**
 * Un corazón para la física: una esfera (Verlet) que cae al bowl, rebota
 * blando y resbala hacia el fondo como la lombriz. La forma y el giro los
 * pone la vista (heartsView). Sin three: se testea sola.
 */
export class HeartBody {
  readonly p: Point = { x: 0, y: -10, z: 0 }
  private readonly q: Point = { ...this.p }
  dropped = false
  /** Ya ha tocado el bowl (deja de girar y se coloca). */
  landed = false
  /** Impacto más fuerte desde la última lectura (para el boing y el temblor). */
  impact = 0
  /** Temblor extra pedido desde fuera (el cursor lo toca o lo arrastra); lo consume la vista. */
  jiggle = 0
  /** Límite lateral (|x|), el mismo que la lombriz. */
  xLimit = Infinity

  constructor(readonly radius: number) {}

  drop(at: Point): void {
    Object.assign(this.p, at)
    Object.assign(this.q, at)
    this.dropped = true
  }

  step(dt: number): number {
    if (!this.dropped) return 0
    const { p, q } = this
    const v = [(p.x - q.x) * drag, (p.y - q.y) * drag - gravity * dt * dt, (p.z - q.z) * drag]
    const k = Math.min(1, (MAX_SPEED * dt) / (Math.hypot(...v) || 1))
    const [vx, vy, vz] = v.map((c) => c * k) as [number, number, number]
    Object.assign(q, p)
    const x = Math.min(this.xLimit, Math.max(-this.xLimit, p.x + vx))
    Object.assign(p, { x, y: p.y + vy, z: Math.min(depth[1], Math.max(depth[0], p.z + vz)) })
    if (!settle(p, this.radius)) return 0
    const hit = -vy / Math.max(dt, 1e-6)
    this.impact = Math.max(this.impact, hit)
    this.landed = true
    q.y = p.y + vy * bounce
    q.x = p.x - vx * friction
    q.z = p.z - vz * friction
    return hit
  }
}
