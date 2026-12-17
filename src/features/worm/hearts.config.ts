import type { JellyLook } from '@/features/runner/jellyShader'
import { WORM_LOOK } from './worm.config'

/**
 * Gominola de otro color sobre la base de la lombriz, algo más translúcida
 * (el centro deja pasar más luz y la translucidez de las luces es mayor).
 */
const tint = (color: number, shallow: number, deep: number): JellyLook => ({
  ...WORM_LOOK,
  color,
  shallow,
  deep,
  center: 0.5,
  thickAlpha: 0.86,
  sss: 0.6,
})

/**
 * Corazones de gominola que caen al bowl, uno por paso de "Cómo trabajamos"
 * (la lombriz es el primero). Unidades del bowl; el modelo mide 0.45 × 0.41.
 */
export const HEARTS = {
  url: '/models/corazon.glb',
  /**
   * Escala del modelo, cuánto se engorda de canto (el modelo es plano: así
   * queda abultado, tipo gominola) y radio de su esfera de choque (≈ medio
   * ancho a esa escala).
   */
  scale: 0.8,
  puff: 2,
  radius: 0.16,
  /** Peso de cada corazón en puntos de la lombriz (16 = lo mismo que la lombriz entera). */
  mass: 16,
  /** Desde dónde caen (altura y dispersión alrededor del centro del bowl). */
  /**
   * Dónde espera el siguiente (altura del centro y desplazamiento lateral):
   * justo encima del bowl, como la lombriz antes de caer.
   */
  spawn: { y: 0.75, spread: 0.18 },
  /** Segundos mínimos entre dos caídas (si se baja rápido, caen en cascada). */
  interval: 0.7,
  /** Giro al caer (rad/s; 0 = cae recto, de frente, como la lombriz) y lo que tarda en colocarse al reposar (1/s). */
  tumble: 0,
  settle: 2.5,
  /** Reposo: inclinado hacia atrás (rad, apoyado en el bowl) y giro máximo a los lados. */
  rest: { tilt: -0.75, roll: 0.35 },
  /** Grosor para el shader (menos = más luz lo atraviesa: más gelatina, menos caramelo). */
  thick: 0.32,
  /**
   * Temblor gelatinoso propio de cada corazón (shader): base, por impacto
   * (u/s), extra al tocarlo o arrastrarlo, tope y caída por segundo.
   */
  wobble: { rest: 0.0008, impact: 0.004, touch: 0.002, max: 0.014, decay: 1.3 },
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
