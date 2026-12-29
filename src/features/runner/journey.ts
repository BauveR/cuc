import { RUNNER } from './runner.config'

const { dropSize, sizeRate } = RUNNER.journey

/**
 * - `hero`: de pie en el hero, sigue al cursor; al bajar se va con el hero.
 * - `float`: flota en la siguiente sección (entra desde arriba) y sigue al
 *   cursor en gravedad cero.
 * - `fly`: el usuario volvió a subir y ya se ve el suelo del hero: flota
 *   hasta él (sin desaparecer), se endereza y se posa.
 */
export type Phase = 'hero' | 'float' | 'fly'

export interface JourneyInput {
  /** La sección de destino está en su sitio (ver stage.ts → readDrop). */
  readonly active: boolean
  /** El suelo del hero ya se ve: vuelve a él (si no, sigue en la sección). */
  readonly heroInView: boolean
  /** En `fly`: ya ha llegado al suelo del hero. */
  readonly arrived: boolean
}

export interface JourneyStep {
  readonly phase: Phase
  /** Este fotograma entra en la sección (colocarlo arriba). */
  readonly entered: boolean
  /** Este fotograma se posa en el hero. */
  readonly landed: boolean
  /** Escala: entera en el hero, `dropSize` flotando (crece al volver). */
  readonly size: number
}

/**
 * Orquesta el viaje entre secciones. Sin three: se testea sola.
 * Sin animación (dt = 0, reduced-motion) salta directamente al estado final.
 */
export class Journey {
  phase: Phase = 'hero'
  private size = 1

  step({ active, heroInView, arrived }: JourneyInput, dt: number): JourneyStep {
    let entered = false
    let landed = false
    if (this.phase === 'hero' && active) {
      this.phase = 'float'
      entered = true
    } else if (this.phase === 'float' && !active && heroInView) this.phase = 'fly'
    else if (this.phase === 'fly' && active) this.phase = 'float'
    else if (this.phase === 'fly' && (arrived || dt === 0)) {
      this.phase = 'hero'
      landed = true
    }
    const goal = this.phase === 'float' ? dropSize : 1
    this.size = dt === 0 ? goal : this.size + (goal - this.size) * Math.min(1, dt * sizeRate)
    return { phase: this.phase, entered, landed, size: this.size }
  }
}
