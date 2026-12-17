import { WORM } from './worm.config'
import { plateHeight, settle } from './plateSurface'
import { dist, keep, type Point } from './wormPoint'

export type { Point } from './wormPoint'

const { gravity, drag, friction, bounce, depth } = WORM.fall
const { iterations, bend } = WORM.solver
const R = WORM.radius
/** Velocidad lateral (u/s) por debajo de la cual un punto posado se agarra (rozamiento estático). */
const STICK = 0.35

/**
 * Cuerda de gelatina (Verlet): gravedad, tramos fijos, flexión mínima, el
 * bowl debajo (rozamiento y agarre), límites y un punto que se puede coger.
 * Sin three. `step` devuelve el impacto más fuerte del paso (temblor).
 */
export class WormChain {
  readonly points: Point[]
  private readonly prev: Point[]
  /** Límite lateral (|x|): el borde visible del lienzo, lo fija el controlador. */
  xLimit = Infinity
  /** Punto agarrado con el cursor (se queda donde diga, el resto cuelga). */
  private pinned: { index: number; at: Point } | null = null
  private lastDt = 1 / 120

  constructor(
    start: readonly Point[],
    private readonly lengths: readonly number[],
    /** Lo que hay debajo: el plato curvo (o un suelo plano en los tests). */
    private readonly ground: (x: number, z: number) => number = plateHeight,
  ) {
    this.points = start.map((p) => ({ ...p }))
    this.prev = start.map((p) => ({ ...p }))
  }

  /** Empuja los puntos (u/s) —el cursor que la toca—. */
  push(index: number, vx: number, vz: number, dt: number): void {
    const p = this.prev[index]
    if (p) Object.assign(p, { x: p.x - vx * dt, z: p.z - vz * dt })
  }

  /** Agarra `index` y lo lleva a `at` (null = suelta: sigue con su velocidad). */
  pin(index: number, at: Point | null): void {
    this.pinned = at ? { index, at: { ...at } } : null
  }

  /** Limita la velocidad de todos los puntos (u/s): al soltarla, un lanzamiento suave. */
  clampSpeed(max: number): void {
    this.points.forEach((p, i) => {
      const q = this.prev[i] as Point
      const v = dist(p, q) / this.lastDt
      if (v <= max) return
      const k = max / v
      Object.assign(q, { x: p.x - (p.x - q.x) * k, y: p.y - (p.y - q.y) * k, z: p.z - (p.z - q.z) * k })
    })
  }

  step(dt: number): number {
    this.lastDt = dt
    let impact = 0
    this.points.forEach((p, i) => {
      const q = this.prev[i] as Point
      const vx = (p.x - q.x) * drag
      const vy = (p.y - q.y) * drag - gravity * dt * dt
      const vz = (p.z - q.z) * drag
      Object.assign(q, p)
      Object.assign(p, { x: p.x + vx, y: p.y + vy, z: p.z + vz })
      // Casi quieto de lado: se apoya solo hacia arriba (por la normal, la gravedad lo haría reptar).
      if (settle(p, R, this.ground, Math.hypot(vx, vz) / dt < STICK)) {
        impact = Math.max(impact, -vy / Math.max(dt, 1e-6))
        q.y = p.y + vy * bounce // rebote blando
        q.x = p.x - vx * friction
        q.z = p.z - vz * friction
      }
    })
    for (let k = 0; k < iterations; k++) this.solve()
    return impact
  }

  private solve(): void {
    const pts = this.points
    for (let i = 0; i < pts.length - 1; i++) keep(pts[i] as Point, pts[i + 1] as Point, this.lengths[i] ?? 0, true)
    for (let i = 0; i < pts.length - 2; i++) {
      const span = ((this.lengths[i] ?? 0) + (this.lengths[i + 1] ?? 0)) * bend
      keep(pts[i] as Point, pts[i + 2] as Point, span, false)
    }
    const lim = this.xLimit
    for (const p of pts) {
      Object.assign(p, { x: Math.min(lim, Math.max(-lim, p.x)), z: Math.min(depth[1], Math.max(depth[0], p.z)) })
      settle(p, R, this.ground, true) // solo sube: empujar de lado en cada iteración la hacía reptar
    }
    if (this.pinned) Object.assign(pts[this.pinned.index] ?? {}, this.pinned.at)
  }
}
