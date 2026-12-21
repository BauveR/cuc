/**
 * Escena de líneas (referencia: pista en perspectiva con cajas en alambre y
 * destellos de velocidad). Tinta sobre papel: los colores son los tokens.
 * Unidades de mundo ≈ metros; la cámara avanza hacia −z con el scroll.
 */
export const WIRE = {
  colors: { ink: '#141414', paper: '#f3f0ea' },
  camera: { fov: 55, near: 0.1, far: 400, y: 1.6 },
  /** Recorrido de la cámara en z de inicio (scroll 0) a fin (scroll 1). */
  travel: { from: 12, to: -260 },
  /** Suavizado del avance (mayor = sigue al scroll más rápido). */
  damping: 4,
  /** Niebla del color del papel: las líneas lejanas se funden con el fondo. */
  fog: { near: 18, far: 140 },
  /** Líneas del suelo: paralelas en z, convergen por perspectiva. */
  track: { lines: 9, spacing: 3.2, from: 40, to: -400 },
  /** Cajas en alambre a lo largo de la pista: [x, z, ancho, alto, fondo]. */
  boxes: [
    [0, -14, 3.4, 0.9, 2.4],
    [-7, -26, 4.2, 0.7, 2],
    [6.5, -34, 3.6, 0.7, 2],
    [0, -70, 3, 1.2, 3],
    [-9, -96, 5, 0.8, 2.4],
    [8, -120, 3.2, 1, 2.6],
    [0, -160, 4, 0.9, 2.2],
    [-6, -200, 3.6, 0.8, 2],
    [6, -235, 4.4, 1, 2.8],
  ] as ReadonlyArray<readonly [number, number, number, number, number]>,
  /** Destellos: trazos cortos en un túnel alrededor del eje de avance. */
  streaks: { count: 160, radius: [7, 32], length: [2, 9], from: 20, to: -380, seed: 7 },
  /** Opacidad de las líneas (finas y algo atenuadas: es fondo, no figura). */
  opacity: { track: 0.55, boxes: 0.8, streaks: 0.45 },
} as const

export type WireConfig = typeof WIRE
