import { RUNNER } from './runner.config'

const { dropSize, sizeRate } = RUNNER.journey

/**
 * - `hero`: en el hero (sigue al cursor; al bajar corre al fondo: ExitRun).
 * - `drop`: cae desde arriba en la siguiente sección.
 * - `stop`: ya en la sección; vuelve a seguir al cursor.
 * - `fly`: el usuario volvió a subir: sale volando y reaparece en el hero.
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
}

export interface JourneyStep {
  readonly phase: Phase
  /** Altura desde la que empezar a caer este fotograma (null = nada). */
  readonly dropFrom: number | null
  /** Subida extra del vuelo de vuelta. */
  readonly flyY: number
  /** Velocidad de ese vuelo (u/s; 0 fuera de él). */
  readonly flyV: number
  /** Escala del personaje: entera en el hero, `dropSize` fuera (encoge al caer). */
  readonly size: number
}

/**
 * Orquesta el viaje entre secciones. Sin three: se testea sola.
 * Sin animación (dt = 0, reduced-motion) salta directamente al estado final.
 */
export class Journey {
  phase: Phase = 'hero'
  private flyY = 0
  private flyV = 0
  private size = 1

  step({ exit, active, ceiling, height }: JourneyInput, dt: number): JourneyStep {
    let dropFrom: number | null = null
    const enter = (from: number) => {
      this.phase = 'drop'
      this.flyY = 0
      dropFrom = dt > 0 ? from : 0
    }
    if (this.phase === 'hero' && active && exit >= 1) enter(ceiling)
    else if (this.phase === 'drop' && height <= 0) this.phase = 'stop'
    else if ((this.phase === 'drop' || this.phase === 'stop') && !active) this.startFly()
    else if (this.phase === 'fly') {
      if (active) enter(Math.min(height + this.flyY, ceiling))
      else this.advanceFly(ceiling, dt)
    }
    if (dt === 0 && this.phase === 'drop') this.phase = 'stop'
    const size = this.phase === 'hero' ? 1 : dropSize
    this.size = dt === 0 ? size : this.size + (size - this.size) * Math.min(1, dt * sizeRate)
    const flyV = this.phase === 'fly' ? this.flyV : 0
    return { phase: this.phase, dropFrom, flyY: this.flyY, flyV, size: this.size }
  }

  private startFly(): void {
    this.phase = 'fly'
    this.flyY = 0
    this.flyV = RUNNER.journey.flyKick
  }

  private advanceFly(ceiling: number, dt: number): void {
    this.flyV += RUNNER.journey.flyAccel * dt
    this.flyY += this.flyV * dt
    if (dt === 0 || this.flyY > ceiling) {
      this.phase = 'hero'
      this.flyY = 0
    }
  }
}
