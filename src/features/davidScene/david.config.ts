/** Las dos escenas del David que sustituyen al vídeo de Integraciones, en orden. */
export const DAVID_SCENES = [
  {
    id: 'office',
    url: '/models/escena-1-oficina.glb',
    /** Duración del tramo en el vídeo original (s): reparte el scroll igual. */
    duration: 2.27,
    /** Ángulo horizontal mínimo (°): en pantallas verticales abre el campo para no cortar el busto. */
    minHFov: 26,
    /** Nodos del GLB que no se muestran: sin visor de RV en la cara del David. */
    hidden: ['VisorRV'],
  },
  { id: 'synthwave', url: '/models/escena-2-synthwave.glb', duration: 2.52, minHFov: 40, hidden: ['Suelo'] },
  // Suelo: lo sustituye el espejo de reflections.config.
] as const

export type DavidSceneId = (typeof DAVID_SCENES)[number]['id']

export const DAVID = {
  /** 50° horizontales en 16:9, como en el vídeo. */
  vFov: 29.4,
  near: 0.05,
  far: 600,
  /** Multiplica pantallas y sol (materiales sin luz) para que brillen. */
  glow: 1.6,
  /**
   * Retoques de material por nombre. Cromo 0,08 → 0,3: tan pulido, el foco rosa
   * dejaba puntos muy intensos que el bloom convertía en destellos.
   */
  materials: { Cromo: { roughness: 0.3 } } as Readonly<Record<string, { readonly roughness: number }>>,
  /** Contraluz naranja del synthwave (1,2 en el original: franja fuerte en el suelo). */
  synthBacklight: 0.35,
  /** Luz rosa de los paneles (12 en el original): a 2 m del busto de cromo lo quemaba. */
  synthPanelLight: 4,
} as const
