import { describe, expect, it } from 'vitest'
import { BowlWorld } from './bowlWorld'
import { HEARTS } from './hearts.config'
import { plateHeight } from './plateSurface'
import { WORM } from './worm.config'
import { WormChain } from './wormChain'
import { liftShape, wormShape } from './wormShape'
import { dist } from './wormPoint'

const DT = 1 / 60
const world = () => new BowlWorld(new WormChain(liftShape(wormShape().rest), wormShape().lengths))
const run = (w: BowlWorld, seconds: number) => {
  for (let t = 0; t < seconds; t += DT) w.step(DT)
}

describe('BowlWorld (lo que cae al bowl)', () => {
  it('nada cae hasta que se lee el primer paso; entonces, la lombriz', () => {
    const w = world()
    run(w, 1)
    expect(w.started).toBe(false)
    w.want = 1
    run(w, 0.1)
    expect(w.started).toBe(true)
    expect(w.hearts.every((h) => !h.dropped)).toBe(true)
  })

  it('como la lombriz: el siguiente espera flotando encima del bowl y cae en su paso', () => {
    const w = world()
    w.want = 1
    run(w, 0.5)
    const [first, second] = w.hearts
    expect(first?.presented).toBe(true) // aparece al caer la lombriz
    expect(first?.dropped).toBe(false)
    const waitingY = first?.p.y ?? 0
    run(w, 1)
    expect(first?.p.y).toBe(waitingY) // quieto hasta su paso
    w.want = 2
    run(w, 0.6)
    expect(first?.dropped).toBe(true)
    expect(first?.p.y).toBeLessThan(waitingY - 0.3) // ha caído (rápido: misma gravedad)
    expect(second?.presented).toBe(true)
  })

  it('un corazón por paso, en orden y con una pausa mínima entre caídas', () => {
    const w = world()
    w.want = 5 // se ha bajado de golpe: caen en cascada
    run(w, HEARTS.interval * 1.5)
    expect(w.hearts.filter((h) => h.dropped).length).toBe(1)
    run(w, HEARTS.interval * 4)
    expect(w.hearts.every((h) => h.dropped)).toBe(true)
  })

  it('todos acaban dentro del bowl, sobre el cristal y sin solaparse', () => {
    const w = world()
    w.settleAll()
    const { center, radius } = WORM.plate
    const hearts = w.hearts.map((h) => h.p)
    for (const p of hearts) {
      expect(p.y).toBeGreaterThanOrEqual(plateHeight(p.x, p.z) + HEARTS.radius - 1e-3)
      expect(Math.hypot(p.x - center[0], p.z - center[1])).toBeLessThan(radius)
    }
    hearts.forEach((a, i) => hearts.slice(i + 1).forEach((b) => expect(dist(a, b)).toBeGreaterThan(HEARTS.radius * 2 * 0.9)))
  })
})
