export interface Point {
  x: number
  y: number
  z: number
}

export const dist = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)

/**
 * Lleva a y b a distancia `len` (exacta) o al menos `len` (exact = false).
 * `shareA`: parte de la corrección que se lleva a (0.5 = mismo peso; con
 * pesos ma y mb, shareA = mb / (ma + mb): el ligero se mueve más).
 */
export const keep = (a: Point, b: Point, len: number, exact: boolean, shareA = 0.5): void => {
  const d = dist(a, b) || 1e-6
  if (!exact && d >= len) return
  const k = (d - len) / d
  const [dx, dy, dz] = [(b.x - a.x) * k, (b.y - a.y) * k, (b.z - a.z) * k]
  Object.assign(a, { x: a.x + dx * shareA, y: a.y + dy * shareA, z: a.z + dz * shareA })
  const sb = 1 - shareA
  Object.assign(b, { x: b.x - dx * sb, y: b.y - dy * sb, z: b.z - dz * sb })
}
