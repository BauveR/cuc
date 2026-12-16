import { WORM } from './worm.config'
import type { Point } from './wormChain'

/**
 * Forma inicial: la del modelo (`rest`), subida para que su punto más alto
 * quede a `top`, con un poco de profundidad (`sway`) para que no caiga plana.
 */
export const liftShape = (rest: readonly Point[], top = WORM.start.top, sway = WORM.start.sway): Point[] => {
  const lift = top - Math.max(...rest.map((p) => p.y))
  return rest.map((p, i) => ({ x: p.x, y: p.y + lift, z: p.z + Math.sin(i * 0.9) * sway }))
}
