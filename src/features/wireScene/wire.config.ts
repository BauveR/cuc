/**
 * Escena de líneas (referencia: pista en perspectiva con esferas en alambre y
 * destellos de velocidad). Tinta sobre papel: los colores son los tokens.
 * Unidades de mundo ≈ metros; la cámara avanza hacia −z con el scroll.
 */
export const WIRE = {
  /** sphere: gris claro de día para las esferas (con su opacidad queda ≈ #b9b6b1 sobre el papel). */
  colors: { ink: '#141414', paper: '#f3f0ea', sphere: '#9e9b96' },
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
   * alturas de 0 a 8, mezclados para dar profundidad. Una cada 19 m de z −14 a
   * −375: repartidas por todo el túnel, también el tramo que se ve al final del
   * recorrido (la cámara llega a −260 y ve ~140 m). Ninguna corta el eje por el que
   * pasa la cámara (geometry.test.ts).
   */
  spheres: [
    [0, -14, 0.6, 0],
    [-6, -33, 2.6, 0],
    [5, -52, 0.5, 3.5],
    [9, -71, 3.8, 0],
    [-3, -90, 1.1, 5],
    [2, -109, 0.6, 1.2],
    [-11, -128, 4.5, 1],
    [6, -147, 1.6, 6],
    [-7, -166, 0.9, 2.5],
    [10, -185, 3, 4],
    [-4, -204, 0.5, 7],
    [4, -223, 1.9, 0],
    [-9, -242, 2.8, 5],
    [7, -261, 0.7, 2],
    [-2, -280, 1.4, 8],
    [11, -299, 4, 0],
    [-5, -318, 1.2, 3],
    [8, -337, 0.6, 6.5],
    [-10, -356, 3.4, 0],
    [3, -375, 0.9, 4.5],
  ] as ReadonlyArray<readonly [x: number, z: number, radius: number, lift: number]>,
  /** Malla de cada esfera: meridianos, paralelos y pasos por circunferencia. */
  sphere: { meridians: 12, parallels: 7, steps: 40 },
  /** Destellos: trazos cortos en un túnel alrededor del eje de avance. */
  streaks: { count: 160, radius: [7, 32], length: [2, 9], from: 20, to: -380, seed: 7 },
  /** Opacidad de las líneas (finas y algo atenuadas: es fondo, no figura). */
  opacity: { track: 0.55, spheres: 0.7, streaks: 0.45 },
} as const

export type WireConfig = typeof WIRE
