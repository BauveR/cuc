import { Vector3, type Ray } from 'three'
import type { BowlWorld } from './bowlWorld'
import { HEARTS } from './hearts.config'
import { WORM } from './worm.config'
import type { Point } from './wormPoint'

/** Distancia del rayo para coger: holgura sobre el radio de cada forma. */
const GRAB_WORM = WORM.radius * 2.2
const GRAB_HEART = HEARTS.radius * 1.3
const at = new Vector3()

/** Lo que se tiene cogido: dónde está, llevarlo (o soltarlo con null) y hacerlo temblar. */
export interface Held {
  readonly at: Point
  pin(to: Point | null): void
  touch(): void
}

/**
 * Lo más cercano al rayo del cursor que se puede coger: un punto de la
 * lombriz o un corazón ya caído (comparados por su holgura). null = nada.
 * Al soltar, el impulso queda limitado a un lanzamiento suave.
 */
export const nearestTarget = (ray: Ray, world: BowlWorld): Held | null => {
  const { chain, hearts } = world
  let best: { held: Held; score: number } | null = null
  const offer = (score: number, held: () => Held) => {
    if (score < 1 && (!best || score < best.score)) best = { held: held(), score }
  }
  chain.points.forEach((p, i) =>
    offer(ray.distanceToPoint(at.set(p.x, p.y, p.z)) / GRAB_WORM, () => ({
      at: p,
      pin: (to) => {
        chain.pin(i, to)
        if (!to) chain.clampSpeed(WORM.drag.throw)
      },
      touch: () => undefined, // la lombriz tiembla con el temblor que devuelve el puntero
    })),
  )
  for (const h of hearts.filter((b) => b.dropped)) {
    offer(ray.distanceToPoint(at.set(h.p.x, h.p.y, h.p.z)) / GRAB_HEART, () => ({
      at: h.p,
      pin: (to) => h.pin(to, WORM.drag.throw),
      touch: () => {
        h.jiggle += HEARTS.wobble.touch
      },
    }))
  }
  return (best as { held: Held } | null)?.held ?? null
}
