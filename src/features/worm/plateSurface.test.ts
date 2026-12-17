import { describe, expect, it } from 'vitest'
import { WORM } from './worm.config'
import { plateHeight, settle } from './plateSurface'
import { WormChain } from './wormChain'
import { liftShape, wormShape } from './wormShape'

const { center, radius: R, depth, base } = WORM.plate
const [cx, cz] = center

describe('plato curvo (superficie)', () => {
  it('bajo y curvo: casi plano en el centro, sube hacia el borde; fuera, el suelo', () => {
    expect(plateHeight(cx, cz)).toBeCloseTo(base)
    expect(plateHeight(cx + R * 0.3, cz)).toBeLessThan(base + depth * 0.1) // centro casi plano
    expect(plateHeight(cx + R, cz)).toBeCloseTo(base + depth)
    expect(plateHeight(cx + R * 2, cz)).toBe(0)
  })

  it('un punto hundido en la pared sale por la normal: hacia arriba y hacia el centro', () => {
    const p = { x: cx + R * 0.85, y: 0, z: cz }
    expect(settle(p, WORM.radius)).toBe(true)
    expect(p.y).toBeGreaterThanOrEqual(plateHeight(p.x, p.z) + WORM.radius - 1e-9)
    expect(p.x).toBeLessThan(cx + R * 0.85) // resbala hacia el fondo
    const above = { x: cx, y: 1, z: cz }
    expect(settle(above, WORM.radius)).toBe(false)
  })

  it('la lombriz cae dentro del plato y se queda sobre el cristal', () => {
    const { rest, lengths } = wormShape()
    const chain = new WormChain(liftShape(rest), lengths)
    for (let i = 0; i < 1200; i++) chain.step(1 / 120)
    for (const p of chain.points) {
      expect(p.y).toBeGreaterThanOrEqual(plateHeight(p.x, p.z) + WORM.radius - 1e-6)
      expect(Math.hypot(p.x - cx, p.z - cz)).toBeLessThan(R) // dentro del plato
    }
  })
})
