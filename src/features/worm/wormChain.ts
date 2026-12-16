import { WORM } from './worm.config'

const { gravity, drag, friction, bounce } = WORM.fall
const { iterations, bend } = WORM.solver

export interface Point {
  x: number
  y: number
  z: number
}

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)

/**
 * Cuerda de gelatina (Verlet): puntos con gravedad, tramos de longitud fija,
 * flexión mínima (no se dobla del todo sobre sí misma) y suelo y = radio con
 * rozamiento. Sin three: se testea sola. `step` devuelve la velocidad del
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
    for (const p of pts) p.y = Math.max(p.y, this.floor)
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

/** Forma inicial: en S sobre x, inclinada y girada, a `height` sobre el suelo. */
export const startShape = (lengths: readonly number[], height = WORM.fall.height): Point[] => {
  const { wave, waves, tilt, yaw } = WORM.start
  const total = lengths.reduce((a, b) => a + b, 0)
  let s = -total / 2
  const pts: Point[] = [{ x: s, y: 0, z: 0 }]
  for (const len of lengths) pts.push({ x: (s += len), y: 0, z: 0 })
  return pts.map((p) => {
    const z = Math.sin((p.x / total) * Math.PI * 2 * waves) * wave
    const y = height + p.x * Math.sin(tilt)
    return { x: p.x * Math.cos(yaw) - z * Math.sin(yaw), y, z: p.x * Math.sin(yaw) + z * Math.cos(yaw) }
  })
}
