export interface Point {
  x: number
  y: number
  z: number
}

export const dist = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)

/** Lleva a y b a distancia `len` (exacta) o al menos `len` (exact = false), moviendo los dos por igual. */
export const keep = (a: Point, b: Point, len: number, exact: boolean): void => {
  const d = dist(a, b) || 1e-6
  if (!exact && d >= len) return
  const k = ((d - len) / d) * 0.5
  const dx = (b.x - a.x) * k
  const dy = (b.y - a.y) * k
  const dz = (b.z - a.z) * k
  Object.assign(a, { x: a.x + dx, y: a.y + dy, z: a.z + dz })
  Object.assign(b, { x: b.x - dx, y: b.y - dy, z: b.z - dz })
}
