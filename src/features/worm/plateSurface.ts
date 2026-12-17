import { WORM } from './worm.config'
import type { Point } from './wormPoint'

const { center, radius: R, depth, base, lip, power } = WORM.plate
const E = 0.004

/**
 * Altura de lo que hay debajo en (x, z): el plato de cristal (bajo, curvo:
 * casi plano en el centro y subiendo hacia el borde) o el suelo (0) fuera.
 */
export const plateHeight = (x: number, z: number): number => {
  const r = Math.hypot(x - center[0], z - center[1])
  if (r <= R) return base + depth * (r / R) ** power
  return r <= R + lip ? base + depth : 0
}

/**
 * Mantiene el punto (centro de un tubo de `radius`) sobre la superficie: si
 * se hunde, lo saca a lo largo de la normal (por eso resbala hacia el fondo
 * del plato en vez de quedarse en la pared). `vertical`: solo lo sube (algo
 * agarrado que no debe resbalar). Devuelve si ha tocado.
 */
export const settle = (p: Point, radius: number, height = plateHeight, vertical = false): boolean => {
  const top = height(p.x, p.z) + radius
  if (p.y >= top) return false
  const hx = (height(p.x + E, p.z) - height(p.x - E, p.z)) / (2 * E)
  const hz = (height(p.x, p.z + E) - height(p.x, p.z - E)) / (2 * E)
  const len = Math.hypot(hx, 1, hz)
  // En un escalón (el labio del plato) solo sube; en la curva, sale por la normal (−hx, 1, −hz).
  if (len < 4 && !vertical) {
    const d = (top - p.y) / len // distancia al plano tangente
    p.x -= (hx / len) * d
    p.z -= (hz / len) * d
  }
  p.y = Math.max(p.y, height(p.x, p.z) + radius)
  return true
}
