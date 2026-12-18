import { RUNNER } from './runner.config'

const { dropSize, sizeRate, flyTime, plop } = RUNNER.journey

/**
 * - `hero`: en el hero (sigue al cursor; al bajar corre al fondo: ExitRun).
 * - `drop`: cae desde arriba en la siguiente sección.
 * - `stop`: ya en la sección; vuelve a seguir al cursor.
 * - `fly`: el usuario volvió a subir y ya se ve el suelo del hero: vuela
 *   desde su sitio hasta él (sin desaparecer) y se posa como contenido.
 */
export type Phase = 'hero' | 'drop' | 'stop' | 'fly'

export interface JourneyInput {
  /** Progreso de la salida del hero (0…1). */
  readonly exit: number
  /** La sección de destino está en su sitio (ver stage.ts → readDrop). */
  readonly active: boolean
  /** Altura sobre su suelo a la que el personaje queda fuera de pantalla. */
  readonly ceiling: number
  /** Altura actual del personaje sobre el suelo (0 = de pie). */
  readonly height: number
  /** Altura del suelo del hero sobre el de la sección (unidades del mundo). */
  readonly heroAbove: number
  /** El suelo del hero ya se ve: vuelve a él volando (si no, espera en la sección). */
  readonly heroInView: boolean
}

export interface JourneyStep {
  readonly phase: Phase
  /** Altura desde la que empezar a caer este fotograma (null = nada). */
  readonly dropFrom: number | null
  /** Vuelo de vuelta: 0 = en el suelo de la sección … 1 = en el del hero. */
  readonly flyK: number
  /** Velocidad vertical de ese vuelo (u/s; 0 fuera de él). */
  readonly flyV: number
  /** Escala: entera en el hero, `dropSize` fuera (encoge al caer, crece al volver). */
  readonly size: number
  /** En el hero, corre al fondo con el scroll (no justo después de volver). */
  readonly runOut: boolean
}

/** Sube despacio, acelera y se posa suave. */
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/**
 * Orquesta el viaje entre secciones. Sin three: se testea sola.
 * Sin animación (dt = 0, reduced-motion) salta directamente al estado final.
 * Tras volver volando no corre al fondo hasta que el hero vuelve arriba del
 * todo (exit 0): si no, al subir aparecería en el horizonte.
 */
export class Journey {
  phase: Phase = 'hero'
  private flyT = 0
  private flyK = 0
  private returned = false
  private size = 1

  step(input: JourneyInput, dt: number): JourneyStep {
    const { exit, active, ceiling, height, heroAbove, heroInView } = input
    let dropFrom: number | null = null
    let flyV = 0
    const enter = (from: number) => {
      Object.assign(this, { phase: 'drop', flyK: 0, returned: false })
      dropFrom = dt > 0 ? Math.max(0, Math.min(from, ceiling)) : 0
    }
    if (this.phase === 'hero' && active && exit >= 1) enter(ceiling)
    else if (this.phase === 'drop' && height <= 0) this.phase = 'stop'
    else if (this.phase === 'stop' && !active && heroInView) {
      Object.assign(this, { phase: 'fly', flyT: 0, flyK: 0 })
      dropFrom = 0 // de pie: el vuelo lleva la altura
    } else if (this.phase === 'fly' && active) enter(this.flyK * heroAbove)
    else if (this.phase === 'fly') {
      this.flyT += dt
      const k = dt === 0 ? 1 : ease(Math.min(1, this.flyT / flyTime))
      flyV = dt > 0 ? ((k - this.flyK) * heroAbove) / dt : 0
      this.flyK = k
      if (k >= 1) {
        Object.assign(this, { phase: 'hero', flyK: 0, returned: true })
        dropFrom = dt > 0 ? plop : 0
      }
    }
    if (this.phase === 'hero' && exit === 0) this.returned = false
    if (dt === 0 && this.phase === 'drop') this.phase = 'stop'
    const goal = this.phase === 'hero' ? 1 : this.phase === 'fly' ? dropSize + (1 - dropSize) * this.flyK : dropSize
    this.size = dt === 0 || this.phase === 'fly' ? goal : this.size + (goal - this.size) * Math.min(1, dt * sizeRate)
    const runOut = this.phase === 'hero' && !this.returned
    return { phase: this.phase, dropFrom, flyK: this.flyK, flyV, size: this.size, runOut }
  }
}
