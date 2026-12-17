import type { JellyLook } from '@/features/runner/jellyShader'
import { LOOK } from '@/features/runner/runner.config'

/**
 * Lombriz de gominola de "Cómo trabajamos": se muestra de frente con su
 * forma, cae una vez casi al final de la sección, se desparrama como una
 * cuerda de gelatina y tiembla despacio en reposo.
 * Unidades del modelo original (mide ~1.25 de largo, radio ~0.05).
 */
export const WORM = {
  /** Radio del cuerpo (gordita, tipo gominola): los puntos de la cadena no bajan del suelo menos de esto. */
  radius: 0.07,
  /** Escala de la forma del modelo (largo de la lombriz). */
  size: 1.25,
  /**
   * Caída: gravedad (u/s²; 16: seca, con peso), amortiguación del aire por subpaso de 1/120 s
   * (0.9993 ≈ −8 %/s; con 0.995 perdía ~45 %/s y caía como en almíbar),
   * rozamiento del suelo y rebote; `depth`: límites en z (hacia el fondo /
   * hacia la cámara): si se acerca demasiado, la perspectiva la baja y se corta.
   */
  fall: { gravity: 16, drag: 0.9993, friction: 0.82, bounce: 0.1, depth: [-0.75, 0.42] },
  /**
   * Bowl de cristal en el que cae: centro (x, z), radio, profundidad (lo
   * que sube el borde), grosor de la base, labio y curvatura (2 = cuenco
   * redondo; más = fondo más plano). Fuera del bowl, el suelo.
   */
  plate: { center: [0, -0.15], radius: 0.64, depth: 0.32, base: 0.02, lip: 0.014, power: 2 },
  /** Iteraciones de las restricciones y flexión mínima (fracción de dos tramos rectos). */
  solver: { iterations: 10, bend: 0.88 },
  /**
   * Antes de caer: su forma del modelo (el arco, de frente), con la parte de
   * arriba a `top`, flotando (`bob` de amplitud a `bobRate` rad/s). `sway`:
   * un poco de profundidad para que al caer no se pliegue en un plano.
   */
  start: { top: 1.25, bob: 0.015, bobRate: 1.4, sway: 0.015 },
  /**
   * Temblor de la superficie (shader): base en reposo, por impacto (u/s), con
   * el cursor cerca (distancia, extra), caída por segundo y velocidad del
   * temblor (1 = la del corredor; más bajo = más lento y gelatinoso).
   */
  wobble: { rest: 0.0004, impact: 0.0012, max: 0.004, near: 0.35, poke: 0.0015, decay: 1.5, speed: 0.25 },
  /** Arrastre: lo que tarda el agarre en alcanzar al cursor (1/s; elástico) y velocidad máxima al soltarla (u/s). */
  drag: { follow: 14, throw: 3.5 },
  /** "Boing" del cuerpo al caer: muelle (k, d) de aplastar/estirar, impulso por impacto y tope. */
  squash: { spring: [40, 5.5], kick: 0.015, max: 0.08 },
  /**
   * Algo desde arriba (se ve el interior del bowl) con el suelo (y = 0) a
   * ~85 % del lienzo, casi al final de la sección.
   */
  camera: { fov: 30, position: [0, 1.6, 3.4], target: [0, 0.71, 0] },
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

/**
 * Esqueleto de lombriz.glb (base → seg_00 … seg_13 + punta), extraído una
 * vez: la forma con la que se presenta (de frente, en el plano x-y) y la
 * longitud de cada tramo. El cuerpo es un tubo generado, así que no hace
 * falta descargar el GLB (1 MB); el original está en media-src/worm/.
 */
export const WORM_SHAPE = {
  lengths: [0.05, 0.0875, 0.0875, 0.0875, 0.0848, 0.0801, 0.0832, 0.0875, 0.0801, 0.0801, 0.0872, 0.0875, 0.0875, 0.0875, 0.0875],
  rest: [
    [-0.1214, 0, 0], [-0.1214, 0.05, 0], [-0.1214, 0.1375, 0], [-0.1214, 0.2249, 0],
    [-0.1214, 0.3124, 0], [-0.1047, 0.3955, 0], [-0.0249, 0.4026, 0], [0, 0.3232, 0],
    [0, 0.2357, 0], [0.0493, 0.1725, 0], [0.1184, 0.2131, 0], [0.1214, 0.3002, 0],
    [0.1214, 0.3876, 0], [0.1214, 0.4751, 0], [0.1214, 0.5625, 0], [0.1214, 0.65, 0],
  ],
} as const
