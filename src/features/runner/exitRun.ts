import { RUNNER } from './runner.config'

/** Lo que la salida añade a la pose normal. */
export interface ExitPose {
  /** Profundidad (negativa = hacia el fondo). */
  readonly z: number
  /** 0 = pose normal … 1 = de espaldas a la cámara. */
  readonly away: number
  /** Opacidad global (se desvanece en el horizonte). */
  readonly fade: number
  /** Velocidad de la carrera según lo rápido que se hace scroll. */
  readonly timeScale: number
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

/**
 * Salida del hero: el progreso del scroll (0…1) lleva al personaje hacia el
 * fondo. Ligada al scroll (si te paras, se para; si subes, vuelve). El giro
 * de espaldas es por tiempo, para que no dependa de lo rápido del scroll.
 * Sin three: se testea sola.
 */
export class ExitRun {
  private z = 0
  private away = 0
  private timeScale = 0

  step(progress: number, dt: number): ExitPose {
    const p = clamp(progress, 0, 1)
    const z = -RUNNER.exit.depth * p
    const speed = dt > 0 ? Math.abs(z - this.z) / dt : 0
    this.z = z
    this.away += ((p > 0 ? 1 : 0) - this.away) * Math.min(1, dt * 8)
    const runTarget = clamp(speed / RUNNER.speed, 0, 2) * 1.3
    this.timeScale += (runTarget - this.timeScale) * Math.min(1, dt * 6)
    const { away, timeScale } = this
    return { z, away, timeScale, fade: 1 - smoothstep(0.75, 1, p) }
  }
}
