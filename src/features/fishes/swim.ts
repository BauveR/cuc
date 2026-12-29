import { FISHES, SWIM, type Fish } from './fishes.config'

const DEG = Math.PI / 180
const MAX_WIDTH = Math.max(...FISHES.map((f) => f.width))

export interface FishPose {
  /** Desplazamiento del centro del pez desde el centro del marco (px). */
  readonly x: number
  readonly y: number
  /** Giro (grados) y reflejo horizontal. */
  readonly rotation: number
  readonly scaleX: 1 | -1
}

/** Ancho del pez en fracción del marco (el mayor mide SWIM.size). */
export const fishWidth = (fish: Fish): number => (SWIM.size * fish.width) / MAX_WIDTH

/**
 * Pose del pez `index` con el progreso `p` (0–1) en un marco de `side` px.
 * Avanza en sentido horario por el círculo; la cabeza apunta a la tangente
 * (ángulo + 90°) y se balancea un poco (coleteo).
 */
export const fishPose = (fish: Fish, index: number, p: number, side: number): FishPose => {
  const angle = SWIM.start + (360 * index) / FISHES.length + 360 * SWIM.turns * p
  const head = fish.mirror ? 180 - fish.head : fish.head
  const wobble = SWIM.wobble.degrees * Math.sin(2 * Math.PI * (SWIM.wobble.cycles * SWIM.turns * p) + index * 2)
  return {
    x: Math.cos(angle * DEG) * SWIM.radius * side,
    y: Math.sin(angle * DEG) * SWIM.radius * side,
    rotation: angle + 90 - head + wobble,
    scaleX: fish.mirror ? -1 : 1,
  }
}
