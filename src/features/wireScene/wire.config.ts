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
  /**
   * Esferas en alambre a lo largo de la pista: [x, z, radio, altura], con la
   * altura = hueco entre el suelo y la esfera (0 = apoyada). Tamaños de 0,5 a 4,5 y
   * alturas de 0 a 8, mezclados para dar profundidad. Ninguna corta el eje por el que
   * pasa la cámara (geometry.test.ts).
   */
  spheres: [
    [0, -14, 0.6, 0],
    [-6, -22, 2.6, 0],
    [5, -28, 0.5, 3.5],
    [9, -40, 3.8, 0],
    [-3, -48, 1.1, 5],
    [2, -62, 0.6, 1.2],
    [-11, -75, 4.5, 1],
    [6, -90, 1.6, 6],
    [-7, -118, 0.9, 2.5],
    [10, -132, 3, 4],
    [-4, -150, 0.5, 7],
    [4, -168, 1.9, 0],
    [-9, -190, 2.8, 5],
    [7, -212, 0.7, 2],
    [-2, -230, 1.4, 8],
    [11, -248, 4, 0],
  ] as ReadonlyArray<readonly [x: number, z: number, radius: number, lift: number]>,
  /** Malla de cada esfera: meridianos, paralelos y pasos por circunferencia. */
  sphere: { meridians: 12, parallels: 7, steps: 40 },
  /** Destellos: trazos cortos en un túnel alrededor del eje de avance. */
  streaks: { count: 160, radius: [7, 32], length: [2, 9], from: 20, to: -380, seed: 7 },
  /** Opacidad de las líneas (finas y algo atenuadas: es fondo, no figura). */
  opacity: { track: 0.55, spheres: 0.7, streaks: 0.45 },
} as const

export type WireConfig = typeof WIRE
