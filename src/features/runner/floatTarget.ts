import type { Camera } from 'three'
import type { FloorProjector } from './floor'
import { RUNNER } from './runner.config'
import type { ZoneRead } from './stage'
import type { RunnerInput } from './usePointerInput'

/** Medio cuerpo a los lados (por unidad de altura): en móvil no se sale. */
const SIDE = 0.36

export interface FloatTarget {
  /** y del mundo del reposo de la zona (la raíz del personaje va ahí). */
  readonly y0: number
  /** Adónde van los pies (si estuviera derecho), respecto a y0. */
  readonly x: number
  readonly y: number
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/**
 * Objetivo de la flotación en el plano del personaje, dentro de su zona:
 * - Zona actual y cursor: el cursor (centro del cuerpo en él), sin salirse ni
 *   de la pantalla ni de la sección (al hacer scroll se va con ella).
 * - Si no (o la sección ya no se ve): su reposo, que se mueve con la sección.
 * `body`: altura del cuerpo a su tamaño actual.
 */
export const floatTarget = (
  floor: FloorProjector,
  camera: Camera,
  zone: ZoneRead,
  input: RunnerInput,
  body: number,
): FloatTarget => {
  const y0 = floor.yAt(camera, zone.ground, 0)
  const hi = floor.yAt(camera, Math.min(1, zone.top), y0 + 3) - y0 - body
  const lo = floor.yAt(camera, Math.max(-1, zone.bottom), y0 - 3) - y0
  const edge = (floor.toFloor(camera, 1, zone.ground)?.x ?? Infinity) - SIDE * body
  const hit = zone.active && input.pointer && lo <= hi ? floor.toFloor(camera, input.pointer.x, input.pointer.y) : null
  if (hit) return { y0, x: clamp(hit.x, -edge, edge), y: clamp(hit.y - y0 - body / 2, lo, hi) }
  if (zone.x === null) return { y0, x: clamp(RUNNER.startX, -edge, edge), y: 0 }
  return { y0, x: floor.toFloor(camera, zone.x, zone.ground)?.x ?? 0, y: -body / 2 }
}
