import type { JellyLook } from '@/features/runner/jellyShader'
import { LOOK } from '@/features/runner/runner.config'

/**
 * Lombriz de gominola de "Cómo trabajamos": cae una vez al entrar la
 * sección, se desparrama como una cuerda de gelatina y tiembla en reposo.
 * Unidades del GLB (mide ~1.25 de largo, radio ~0.05).
 */
export const WORM = {
  url: '/models/lombriz.glb',
  /** Radio del cuerpo: los puntos de la cadena no bajan del suelo menos de esto. */
  radius: 0.05,
  /** Caída: altura inicial, gravedad, amortiguación del aire y rozamiento del suelo (por paso). */
  fall: { height: 1.6, gravity: 7, drag: 0.995, friction: 0.82, bounce: 0.25 },
  /** Iteraciones de las restricciones y flexión mínima (fracción de dos tramos rectos). */
  solver: { iterations: 10, bend: 0.88 },
  /** Forma con la que cae: en S, algo inclinada (toca el suelo un extremo antes). */
  start: { wave: 0.1, waves: 1.2, tilt: 0.35, yaw: 0.25 },
  /** Temblor: base en reposo, por impacto (u/s) y con el cursor cerca (distancia, extra). */
  wobble: { rest: 0.0012, impact: 0.004, max: 0.012, near: 0.35, poke: 0.005, decay: 3 },
  /** Suelo (y = 0) cerca del borde inferior del lienzo (~83 %): reposa bajo el contador. */
  camera: { fov: 30, position: [0, 0.9, 2.4], target: [0, 0.45, 0] },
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
