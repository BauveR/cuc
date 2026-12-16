import type { JellyLook } from '@/features/runner/jellyShader'
import { WORM_LOOK } from './worm.config'

/** Gominola de otro color sobre la base de la lombriz (mismo brillo y translucidez). */
const tint = (color: number, shallow: number, deep: number): JellyLook => ({ ...WORM_LOOK, color, shallow, deep })

/**
 * Corazones de gominola que caen al bowl, uno por paso de "Cómo trabajamos"
 * (la lombriz es el primero). Unidades del bowl; el modelo mide 0.45 × 0.41.
 */
export const HEARTS = {
  url: '/models/corazon.glb',
  /** Escala del modelo y radio de su esfera de choque (≈ medio ancho a esa escala). */
  scale: 0.5,
  radius: 0.1,
  /** Desde dónde caen (altura y dispersión alrededor del centro del bowl). */
  spawn: { y: 1.35, spread: 0.16 },
  /** Segundos mínimos entre dos caídas (si se baja rápido, caen en cascada). */
  interval: 0.7,
  /** Giro al caer (rad/s) y lo que tarda en colocarse de cara al reposar (1/s). */
  tumble: 4,
  settle: 2.5,
  /** Reposo: inclinado hacia atrás (rad, apoyado en el bowl) y giro máximo a los lados. */
  rest: { tilt: -0.75, roll: 0.35 },
  /** "Boing" al caer: muelle (k, d), impulso por impacto y tope (como la lombriz). */
  squash: { spring: [40, 5.5], kick: 0.02, max: 0.1 },
  /** Colores: coral, ámbar, lila y turquesa (la lombriz es rosa). */
  looks: [
    tint(0x4a100c, 0xffa08f, 0xe5342b),
    tint(0x4a2c00, 0xffd98a, 0xf08c00),
    tint(0x22104a, 0xcdb0ff, 0x7a3cf0),
    tint(0x083a40, 0x86f2e4, 0x139fb4),
  ],
} as const
