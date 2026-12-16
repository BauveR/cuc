import type { JellyLook } from '@/features/runner/jellyShader'
import { LOOK } from '@/features/runner/runner.config'

/**
 * Lombriz de gominola de "Cómo trabajamos": se muestra de frente con su
 * forma, cae una vez casi al final de la sección, se desparrama como una
 * cuerda de gelatina y tiembla despacio en reposo.
 * Unidades del GLB (mide ~1.25 de largo, radio ~0.05).
 */
export const WORM = {
  url: '/models/lombriz.glb',
  /** Radio del cuerpo: los puntos de la cadena no bajan del suelo menos de esto. */
  radius: 0.05,
  /** Caída: gravedad, amortiguación del aire y rozamiento del suelo (por paso). */
  fall: { gravity: 7, drag: 0.995, friction: 0.82, bounce: 0.25 },
  /** Iteraciones de las restricciones y flexión mínima (fracción de dos tramos rectos). */
  solver: { iterations: 10, bend: 0.88 },
  /**
   * Antes de caer: su forma del modelo (el arco, de frente), con la parte de
   * arriba a `top`, flotando (`bob` de amplitud a `bobRate` rad/s). `sway`:
   * un poco de profundidad para que al caer no se pliegue en un plano.
   */
  start: { top: 1.5, bob: 0.02, bobRate: 1.6, sway: 0.015 },
  /**
   * Temblor de la superficie (shader): base en reposo, por impacto (u/s), con
   * el cursor cerca (distancia, extra), caída por segundo y velocidad del
   * temblor (1 = la del corredor; más bajo = más lento y gelatinoso).
   */
  wobble: { rest: 0.0006, impact: 0.003, max: 0.01, near: 0.35, poke: 0.004, decay: 1.2, speed: 0.32 },
  /** "Boing" del cuerpo al caer: muelle (k, d) de aplastar/estirar, impulso por impacto y tope. */
  squash: { spring: [55, 2.6], kick: 0.05, max: 0.28 },
  /** Suelo (y = 0) a ~91 % del lienzo, que acaba casi al final de la sección. */
  camera: { fov: 30, position: [0, 1.3, 3.4], target: [0, 0.8, 0] },
  lights: {
    sky: 0xffe4f1,
    ground: 0xffd6e8,
    ambient: 0.5,
    exposure: 0.6,
    /** Luces de color para la translucidez (rosa delante, violeta detrás). */
    pink: { color: 0xff5fa8, intensity: 14, position: [0.8, 0.7, 0.9] },
    violet: { color: 0x9b6bff, intensity: 10, position: [-0.9, 0.9, -0.6] },
    sun: { intensity: 0.9, position: [1.5, 3, 2] },
  },
} as const

/** Gominola rosa: más saturada que el corredor (frambuesa en lo grueso). */
export const WORM_LOOK: JellyLook = {
  ...LOOK,
  color: 0x4a0a2a,
  shallow: 0xff8cc6,
  deep: 0xe0127a,
  sss: 0.45,
  center: 0.7,
  thickAlpha: 0.94,
}
