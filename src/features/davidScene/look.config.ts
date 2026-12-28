import type { DavidSceneId } from './david.config'
import type { GodRaysConfig } from './godRays'

/** Gradación de color de una escena (se aplica tras el bloom). */
export interface Grade {
  /** Multiplicador lineal antes de la curva. */
  readonly exposure: number
  /** 1 = sin cambio; >1 más contraste alrededor del gris medio. */
  readonly contrast: number
  /** 1 = sin cambio; >1 colores más vivos. */
  readonly saturation: number
  /** Tinte de sombras (se suma, lineal): levanta los negros hacia ese color. */
  readonly lift: readonly [number, number, number]
  /** Tinte de luces (multiplica, lineal). */
  readonly gain: readonly [number, number, number]
  /** Oscurecimiento de esquinas (0 = nada). */
  readonly vignette: number
}

/** Halo de las fuentes brillantes (UnrealBloomPass). */
export interface Bloom {
  /** Intensidad del halo. */
  readonly strength: number
  /** Cuánto se extiende (0..1). */
  readonly radius: number
  /** Luminancia a partir de la cual brilla: pantallas, neones y sol pasan; lo iluminado no. */
  readonly threshold: number
}

export interface Look {
  readonly bloom: Bloom
  readonly grade: Grade
  /** Rayos de luz volumétrica desde el sol (solo synthwave). */
  readonly godRays?: GodRaysConfig
}

/**
 * Aspecto de cada escena. Oficina: pastel luminoso, halo suave en pantallas y
 * flexos, luces algo más cálidas. Synthwave: neones con halo marcado, negros
 * hacia el morado y más contraste.
 */
export const LOOKS: Record<DavidSceneId, Look> = {
  office: {
    bloom: { strength: 0.45, radius: 0.5, threshold: 1.0 },
    grade: {
      exposure: 1.02,
      contrast: 1.08,
      saturation: 1.1,
      lift: [0.008, 0.004, 0.014],
      gain: [1.03, 0.99, 1.0],
      vignette: 0.28,
    },
  },
  synthwave: {
    bloom: { strength: 0.6, radius: 0.45, threshold: 1.05 },
    godRays: { source: [0.25, 5.1, -52], strength: 2.4, decay: 0.97, density: 0.6, threshold: 1.2, radius: 0.22 },
    grade: {
      exposure: 1.0,
      contrast: 1.14,
      saturation: 1.18,
      lift: [0.012, 0.0, 0.022],
      gain: [1.04, 0.98, 1.02],
      vignette: 0.38,
    },
  },
}
