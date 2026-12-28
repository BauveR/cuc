/**
 * Escena de líneas (referencia: pista en perspectiva con esferas en alambre y
 * destellos de velocidad). Tinta sobre papel: los colores son los tokens.
 * Unidades de mundo ≈ metros; la cámara avanza hacia −z con el scroll.
 */
export const WIRE = {
  colors: { ink: '#141414', paper: '#f3f0ea' },
  /** Noche (sección tone="night"): fondo azul (= token night) y líneas blancas. */
  night: { background: '#0b1730', line: '#ffffff', damping: 4 },
  camera: { fov: 55, near: 0.1, far: 400, y: 1.6 },
  /** Recorrido de la cámara en z de inicio (scroll 0) a fin (scroll 1). */
  travel: { from: 12, to: -260 },
  /** Suavizado del avance (mayor = sigue al scroll más rápido). */
  damping: 4,
  /** Niebla del color del papel: las líneas lejanas se funden con el fondo. */
  fog: { near: 18, far: 140 },
  /** Líneas del suelo: paralelas en z, convergen por perspectiva. */
  track: { lines: 9, spacing: 3.2, from: 40, to: -400 },
  /** Esferas en alambre a lo largo de la pista, apoyadas en el suelo: [x, z, radio]. */
  spheres: [
    [0, -14, 1.3],
    [-7, -26, 1.7],
    [6.5, -34, 1.4],
    [0, -70, 1.6],
    [-9, -96, 2.2],
    [8, -120, 1.5],
    [0, -160, 1.8],
    [-6, -200, 1.5],
    [6, -235, 2],
  ] as ReadonlyArray<readonly [number, number, number]>,
  /** Malla de cada esfera: meridianos, paralelos y pasos por circunferencia. */
  sphere: { meridians: 12, parallels: 7, steps: 40 },
  /** Destellos: trazos cortos en un túnel alrededor del eje de avance. */
  streaks: { count: 160, radius: [7, 32], length: [2, 9], from: 20, to: -380, seed: 7 },
  /** Opacidad de las líneas (finas y algo atenuadas: es fondo, no figura). */
  opacity: { track: 0.55, spheres: 0.7, streaks: 0.45 },
} as const

export type WireConfig = typeof WIRE
