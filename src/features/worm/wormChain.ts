import { WORM } from './worm.config'

const { gravity, drag, friction, bounce, depth } = WORM.fall
const { iterations, bend } = WORM.solver

export interface Point {
  x: number
  y: number
  z: number
}

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)

/**
 * Cuerda de gelatina (Verlet): puntos con gravedad, tramos de longitud fija,
 * flexión mínima (no se dobla del todo sobre sí misma), suelo y = radio con
 * rozamiento y límites de profundidad (no se acerca de más a la cámara). Sin three: se testea sola. `step` devuelve la velocidad del
 * impacto más fuerte de este paso (para el temblor).
 */
export class WormChain {
  readonly points: Point[]
  private readonly prev: Point[]

  constructor(
    start: readonly Point[],
    private readonly lengths: readonly number[],
    private readonly floor = WORM.radius,
  ) {
    this.points = start.map((p) => ({ ...p }))
    this.prev = start.map((p) => ({ ...p }))
  }

  /** Empuja los puntos (u/s) —el cursor que la toca—. */
  push(index: number, vx: number, vz: number, dt: number): void {
    const p = this.prev[index]
    if (p) Object.assign(p, { x: p.x - vx * dt, z: p.z - vz * dt })
  }

  step(dt: number): number {
    let impact = 0
    this.points.forEach((p, i) => {
      const q = this.prev[i] as Point
      const vx = (p.x - q.x) * drag
      const vy = (p.y - q.y) * drag - gravity * dt * dt
      const vz = (p.z - q.z) * drag
      Object.assign(q, p)
      Object.assign(p, { x: p.x + vx, y: p.y + vy, z: p.z + vz })
      if (p.y < this.floor) {
        impact = Math.max(impact, -vy / Math.max(dt, 1e-6))
        p.y = this.floor
        q.y = this.floor + vy * bounce // rebote blando
        q.x = p.x - vx * friction
        q.z = p.z - vz * friction
      }
    })
    for (let k = 0; k < iterations; k++) this.solve()
    return impact
  }

  private solve(): void {
    const pts = this.points
    for (let i = 0; i < pts.length - 1; i++) this.keep(pts[i] as Point, pts[i + 1] as Point, this.lengths[i] ?? 0, true)
    for (let i = 0; i < pts.length - 2; i++) {
      const span = ((this.lengths[i] ?? 0) + (this.lengths[i + 1] ?? 0)) * bend
      this.keep(pts[i] as Point, pts[i + 2] as Point, span, false)
    }
    for (const p of pts) Object.assign(p, { y: Math.max(p.y, this.floor), z: Math.min(depth[1], Math.max(depth[0], p.z)) })
  }

  /** Lleva a y b a distancia `len` (exacta) o al menos `len` (exact = false). */
  private keep(a: Point, b: Point, len: number, exact: boolean): void {
    const d = dist(a, b) || 1e-6
    if (!exact && d >= len) return
    const k = ((d - len) / d) * 0.5
    const dx = (b.x - a.x) * k
    const dy = (b.y - a.y) * k
    const dz = (b.z - a.z) * k
    Object.assign(a, { x: a.x + dx, y: a.y + dy, z: a.z + dz })
    Object.assign(b, { x: b.x - dx, y: b.y - dy, z: b.z - dz })
  }
}

/**
 * Forma inicial: la del modelo (`rest`), subida para que su punto más alto
 * quede a `top`, con un poco de profundidad (`sway`) para que no caiga plana.
 */
export const liftShape = (rest: readonly Point[], top = WORM.start.top, sway = WORM.start.sway): Point[] => {
  const lift = top - Math.max(...rest.map((p) => p.y))
  return rest.map((p, i) => ({ x: p.x, y: p.y + lift, z: p.z + Math.sin(i * 0.9) * sway }))
}
