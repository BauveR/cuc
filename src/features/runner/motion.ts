import { RUNNER } from './runner.config'
import { Spring } from './spring'

/** Pose del personaje en un fotograma (la aplica RunnerRig). */
export interface RunnerPose {
  readonly x: number
  readonly y: number
  readonly rotY: number
  /** Aplastar/estirar conservando volumen (pivota en los pies). */
  readonly scaleY: number
  readonly scaleXZ: number
  readonly lean: number
  /** Giro extra del hueso de la cabeza. */
  readonly head: number
  /** Temblor de superficie (uniform del shader). */
  readonly wobble: number
  /** Velocidad de la animación de carrera (0 = quieto). */
  readonly timeScale: number
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const { jump: J, springs: K } = RUNNER

/**
 * Física del corredor: persigue un objetivo en x, salta con gravedad y
 * deforma el cuerpo con muelles (gelatina). Sin three: se testea sola.
 */
export class RunnerMotion {
  targetX: number = RUNNER.startX
  private x: number = RUNNER.startX
  private y = 0
  private rotY = 0
  velY = 0
  private prevVel = 0
  private airborne = false
  /** Cuenta atrás del impulso (se encoge antes de saltar). */
  private launchIn = -1
  private wobble = 0
  private timeScale = 0
  private time = 0
  private readonly squash = new Spring(...K.squash)
  private readonly leanSpring = new Spring(...K.lean)
  private readonly headSpring = new Spring(...K.head)

  /** Salto blandito: se encoge, sale estirado y se aplasta al caer. */
  jump(): void {
    if (this.airborne || this.launchIn >= 0) return
    this.squash.v -= J.crouch
    this.launchIn = J.delay
  }

  /** Se posa en `x` (llega flotando a velocidad `vy`): sin rebote, las rodillas absorben un poco. */
  land(x: number, vy = 0): void {
    Object.assign(this, { x, targetX: x, y: 0, velY: 0, airborne: false, launchIn: -1 })
    this.squash.v -= J.land + Math.abs(vy) * J.splat
  }

  step(dt: number): RunnerPose {
    this.time += dt
    if (this.launchIn >= 0 && (this.launchIn -= dt) < 0) {
      this.velY = J.velocity
      this.airborne = true
      this.squash.v += J.kick
    }
    const dx = this.targetX - this.x
    const moving = Math.abs(dx) > RUNNER.arrive
    const advance = moving ? Math.sign(dx) * Math.min(Math.abs(dx), RUNNER.speed * dt) : 0
    this.x += advance
    const vel = dt > 0 ? advance / dt : 0
    const accel = dt > 0 ? (Math.abs(vel) - Math.abs(this.prevVel)) / dt : 0
    this.prevVel = vel
    const targetRot = moving ? (Math.sign(dx) * Math.PI) / 2 : 0
    this.rotY += (targetRot - this.rotY) * Math.min(1, dt * 10)
    if (this.airborne) {
      this.velY -= J.gravity * dt
      this.y += this.velY * dt
      if (this.y <= 0) {
        this.y = 0
        this.airborne = false
        this.squash.v -= Math.abs(this.velY) * J.splat
        this.wobble += J.wobble
        this.velY = 0
      }
    }
    if (Math.abs(accel) > 1) {
      this.leanSpring.v += accel * 0.004
      this.wobble += Math.min(Math.abs(accel) * 0.00008, 0.004)
    }
    const breathe = moving || this.airborne ? 0 : Math.sin(this.time * 2.4) * 0.025
    const stretchAir = this.airborne ? clamp(Math.abs(this.velY) * 0.03, 0, 0.12) : 0
    const sq = clamp(this.squash.step(breathe + stretchAir, dt), -0.45, 0.45)
    const lean = this.leanSpring.step(moving ? 0.12 : 0, dt)
    const head = this.headSpring.step(-lean * 1.4 + this.squash.v * 0.02, dt)
    this.wobble *= Math.exp(-dt * 3.5)
    this.timeScale += ((moving ? 1.3 : 0) - this.timeScale) * Math.min(1, dt * 6)
    const scaleY = 1 + sq
    const { x, y, rotY, timeScale } = this
    return { x, y, rotY, scaleY, scaleXZ: 1 / Math.sqrt(scaleY), lean, head, timeScale, wobble: Math.min(this.wobble, 0.014) }
  }
}
