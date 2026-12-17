import { HEARTS } from './hearts.config'
import { HeartBody } from './heartBody'
import { settle } from './plateSurface'
import { WORM } from './worm.config'
import type { WormChain } from './wormChain'
import { keep, type Point } from './wormPoint'

const { center } = WORM.plate
const STEP = 1 / 120
/** Parte del choque punto-corazón que se lleva el punto (pesos 1 y HEARTS.mass). */
const SHARE = HEARTS.mass / (HEARTS.mass + 1)

/** Dónde espera flotando la forma `i` (1…4): justo encima del bowl, algo desplazada a un lado. */
const spawnAt = (i: number): Point => {
  const a = i * 2.4
  const { y, spread } = HEARTS.spawn
  return { x: center[0] + Math.cos(a) * spread, y, z: center[1] + Math.sin(a) * spread * 0.3 }
}

/**
 * Todo lo que cae al bowl: la lombriz (forma 0) y los corazones (1…4). La
 * siguiente forma espera flotando encima del bowl; suelta una por paso leído
 * (`want`), con un mínimo entre caídas, y resuelve los choques entre ellas
 * (esferas) y con la lombriz. Sin three.
 */
export class BowlWorld {
  readonly hearts = HEARTS.looks.map(() => new HeartBody(HEARTS.radius))
  /** Cuántas formas deben haber caído (pasos leídos, o todas en móvil). */
  want = 0
  private released = 0
  private wait = 0

  constructor(readonly chain: WormChain) {}

  /** La lombriz ya cae (la primera forma, o porque la han cogido). */
  get started(): boolean {
    return this.released > 0
  }

  start(): void {
    if (this.released === 0) this.drop(this.released++)
  }

  /** Avanza `dt` en subpasos; `pin(k)` fija el agarre del cursor. Devuelve el impacto más fuerte. */
  step(dt: number, pin: (k: number) => void = () => undefined): number {
    this.release(dt)
    if (!this.started) return 0
    let impact = 0
    for (let t = 0; t < dt - 1e-6; t += STEP) {
      const h = Math.min(STEP, dt - t)
      pin((t + h) / dt)
      impact = Math.max(impact, this.chain.step(h), ...this.hearts.map((b) => b.step(h)))
      this.collide()
    }
    return impact
  }

  /** Sin animación: todas caídas (una tras otra, como al bajar) y en reposo. */
  settleAll(): void {
    this.want = this.hearts.length + 1
    for (let t = 0; t < HEARTS.interval * this.want + 6; t += STEP) this.step(STEP)
  }

  /** Límite lateral para todo lo que cae (el borde visible del lienzo). */
  set xLimit(x: number) {
    this.chain.xLimit = x
    for (const h of this.hearts) h.xLimit = x
  }

  private release(dt: number): void {
    this.wait -= dt
    if (this.released >= this.want || this.wait > 0) return
    this.drop(this.released++)
    this.wait = HEARTS.interval
  }

  /** Suelta la forma `i` (0 = la lombriz) y presenta la siguiente, flotando, hasta su paso. */
  private drop(i: number): void {
    if (i > 0) this.hearts[i - 1]?.drop()
    this.hearts[i]?.present(spawnAt(i + 1))
  }

  private collide(): void {
    const live = this.hearts.filter((b) => b.dropped)
    live.forEach((a, i) => live.slice(i + 1).forEach((b) => keep(a.p, b.p, a.radius + b.radius, false)))
    // Cada corazón pesa lo que la lombriz entera: el punto de la lombriz se aparta mucho más que él.
    for (const b of live) for (const p of this.chain.points) keep(p, b.p, WORM.radius + b.radius, false, SHARE)
    for (const b of live) settle(b.p, b.radius)
  }
}
