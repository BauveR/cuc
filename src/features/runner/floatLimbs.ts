import { Vector3, type Bone } from 'three'
import { ARM_AXIS, childBone, posed, type PosedBone, type Turn } from './bonePose'
import { GESTURES } from './gestures.config'

const { arms: A, legs: L, spine: S, lag: G, rate } = GESTURES.float
/** Eje lateral de los huesos: + lleva la extremidad hacia atrás (−z), − hacia delante. Verificado con el GLB. */
const X = new Vector3(1, 0, 0)

/** Velocidad flotando (u/s): las extremidades se quedan atrás al moverse. */
export interface Drift {
  readonly vx: number
  readonly vy: number
}

/** Lo que mueve las poses: tiempo, velocidad vertical con retraso (inercia) y rapidez. */
type Motion = { readonly t: number; readonly vy: number; readonly speed: number }

type Part = { readonly bone: PosedBone; readonly turns: (m: Motion) => Turn[] }

/** Dos senos de periodo distinto: un vaivén lento que no se repite a la vista. */
const sway = (t: number, f: number, phase: number) => Math.sin(t * f + phase) * 0.65 + Math.sin(t * f * 1.73 + phase * 2.1) * 0.35

const part = (bone: Bone | undefined, turns: Part['turns']): Part[] => {
  const p = posed(bone)
  return p ? [{ bone: p, turns }] : []
}

/** Brazo (side −1 izq., 1 der.): abierto y al frente, codo doblado hacia delante; sube al bajar, atrás al ir rápido. */
const armParts = (bone: Bone | undefined, side: 1 | -1, phase: number): Part[] => [
  ...part(bone, ({ t, vy, speed }) => [
    [ARM_AXIS, side * (A.open + sway(t, A.rate, phase) * A.sway - vy * A.drag)],
    [X, -A.forward + sway(t, A.rate * 0.8, phase + 1) * A.sway + speed * A.trail],
  ]),
  ...part(childBone(bone), ({ t, speed }) => [[X, -(A.elbow + sway(t, A.rate * 1.3, phase + 2) * A.elbowSway) + speed * A.trail * 0.5]]),
]

/** Pierna: cadera y rodilla flexionadas, pie relajado; cada una a su ritmo (no alternan como al andar). */
const legParts = (bone: Bone | undefined, side: 1 | -1, phase: number): Part[] => {
  const shin = childBone(bone)
  return [
    ...part(bone, ({ t, vy, speed }) => [
      [X, -(L.hip + sway(t, L.rate, phase) * L.sway) + vy * L.drag + speed * L.trail],
      [ARM_AXIS, side * (L.spread + sway(t, L.rate * 0.7, phase + 3) * L.spread * 0.5)],
    ]),
    ...part(shin, ({ t }) => [[X, L.knee + sway(t, L.rate * 1.1, phase + 1.5) * L.kneeSway]]),
    ...part(childBone(shin), ({ t }) => [[X, L.foot + sway(t, L.rate * 0.9, phase + 0.7) * L.sway]]),
  ]
}

/**
 * Gravedad cero: postura neutra de astronauta (brazos al frente con los codos
 * doblados, caderas y rodillas flexionadas, columna algo curvada) con vaivenes
 * lentos e independientes. La velocidad llega a las extremidades con retraso
 * y un pequeño rebote (muelle): se quedan atrás al arrancar y siguen un poco
 * al parar. Se mezcla con un peso que entra al flotar y sale al posarse.
 */
export class FloatLimbs {
  private readonly parts: Part[]
  private weight = 0
  private time = 0
  /** Velocidad vertical y rapidez con retraso, y sus velocidades (muelle). */
  private lag = { vy: 0, speed: 0, dvy: 0, dspeed: 0 }

  constructor(arms: readonly [Bone | undefined, Bone | undefined], legs: readonly [Bone | undefined, Bone | undefined]) {
    const spine = arms[0]?.parent as Bone | undefined
    this.parts = [
      ...part(spine?.isBone ? spine : undefined, ({ t, speed }) => [[X, S.curl + sway(t, S.rate, 0.4) * S.sway - speed * S.trail]]),
      ...armParts(arms[0], -1, 0),
      ...armParts(arms[1], 1, 2.4),
      ...legParts(legs[0], -1, 1.1),
      ...legParts(legs[1], 1, 3.7),
    ]
  }

  /** `drift`: flotando a esa velocidad; null = de pie. Devuelve el peso (0…1). */
  step(drift: Drift | null, dt: number): number {
    this.time += dt
    const goal = drift ? 1 : 0
    this.weight = dt === 0 ? goal : this.weight + (goal - this.weight) * Math.min(1, dt * rate)
    this.follow(drift?.vy ?? 0, drift ? Math.hypot(drift.vx, drift.vy) : 0, dt)
    const w = this.weight * this.weight * (3 - 2 * this.weight)
    const m: Motion = { t: this.time, vy: this.lag.vy, speed: Math.min(this.lag.speed, G.maxSpeed) }
    for (const { bone, turns } of this.parts) bone.blend(w, ...turns(m))
    return w
  }

  /** Muelle poco amortiguado hacia la velocidad real (sin animación: al instante). */
  private follow(vy: number, speed: number, dt: number): void {
    const l = this.lag
    if (dt === 0) return void Object.assign(l, { vy, speed, dvy: 0, dspeed: 0 })
    const h = Math.min(dt, 0.05)
    l.dvy += ((vy - l.vy) * G.stiffness - l.dvy * G.damping) * h
    l.dspeed += ((speed - l.speed) * G.stiffness - l.dspeed * G.damping) * h
    l.vy += l.dvy * h
    l.speed += l.dspeed * h
  }
}
