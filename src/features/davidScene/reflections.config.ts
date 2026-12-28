import type { DavidSceneId } from './david.config'
import type { MirrorConfig } from './mirrorFloor'
import type { EnvironmentConfig } from './sceneEnvironment'

export interface Reflections {
  readonly environment: EnvironmentConfig
  /** Solo el synthwave: suelo pulido que refleja neones, sol y paneles. */
  readonly mirror?: MirrorConfig
}

/**
 * Oficina: entorno del cielo pastel y las dunas, flojo (ya tiene luz de
 * hemisferio): un brillo suave en mesas, sillas y aluminio.
 * Synthwave: entorno horneado en 4 momentos (naranja → noche) para el cromo, y
 * suelo espejo en lugar del plano oscuro del GLB (oculto en david.config).
 */
export const REFLECTIONS: Record<DavidSceneId, Reflections> = {
  office: {
    environment: { position: [0, 2.2, 4], stops: 1, intensity: 0.45 },
  },
  synthwave: {
    environment: { position: [0.8, 1.4, -6.5], stops: 4, intensity: 0.55 },
    mirror: {
      center: [0, -170],
      size: [600, 460],
      y: 0,
      color: '#1c1442',
      strength: 0.25,
      blur: 0.004,
      resolution: 1024,
    },
  },
}
