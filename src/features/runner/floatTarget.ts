import type { Camera } from 'three'
import type { FloorProjector } from './floor'
import type { StageRead } from './stage'
import type { RunnerInput } from './usePointerInput'

/** A los lados (medio cuerpo: en móvil no se sale). */
export const SIDE = 0.35
/** Margen sobre el borde superior desde el que entra flotando. */
const ABOVE = 0.15

export interface FloatTarget {
  /** y del mundo del reposo de la sección (la raíz del personaje va ahí). */
  readonly y0: number
  /** Por dónde entra (arriba, fuera de pantalla, sobre su sitio en el hero), respecto a y0. */
  readonly entry: { readonly x: number; readonly y: number }
  /** Adónde van los pies, respecto a y0. */
  readonly x: number
  readonly y: number
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/**
 * Objetivo de la flotación en el plano del personaje:
 * - `fly` (vuelta al hero): su sitio `heroX` en el suelo del hero.
 * - Con la sección en su sitio y cursor: el cursor (centro del cuerpo en él),
 *   sin salirse de la pantalla.
 * - Si no: el reposo de la sección (se va con ella al hacer scroll).
 * `body`: altura del cuerpo a su tamaño actual.
 */
export const floatTarget = (
  floor: FloorProjector,
  camera: Camera,
  stage: StageRead,
  input: RunnerInput,
  body: number,
  heroX: number,
  fly: boolean,
): FloatTarget => {
  const { drop } = stage
  const y0 = floor.yAt(camera, drop.ground, 0)
  const top = floor.yAt(camera, 1, y0 + 3) - y0
  const bottom = floor.yAt(camera, -1, y0 - 3) - y0
  const edge = (floor.toFloor(camera, 1, drop.ground)?.x ?? Infinity) - SIDE
  const entry = { x: clamp(heroX, -edge, edge), y: top + ABOVE }
  if (fly) return { y0, entry, x: heroX, y: floor.yAt(camera, stage.home, 0) - y0 }
  const hit = drop.active && input.pointer ? floor.toFloor(camera, input.pointer.x, input.pointer.y) : null
  if (hit) return { y0, entry, x: clamp(hit.x, -edge, edge), y: clamp(hit.y - y0 - body / 2, bottom, top - body) }
  return { y0, entry, x: floor.toFloor(camera, drop.x, drop.ground)?.x ?? 0, y: -body / 2 }
}
