import { describe, expect, it } from 'vitest'
import { WORM_SHAPE } from './worm.config'

describe('WORM_SHAPE (esqueleto extraído de lombriz.glb)', () => {
  it('un punto más que tramos, y cada tramo mide lo que dice', () => {
    const { rest, lengths } = WORM_SHAPE
    expect(rest).toHaveLength(lengths.length + 1)
    lengths.forEach((len, i) => {
      const [ax, ay, az] = rest[i] ?? [0, 0, 0]
      const [bx, by, bz] = rest[i + 1] ?? [0, 0, 0]
      expect(Math.hypot(bx - ax, by - ay, bz - az)).toBeCloseTo(len, 3)
    })
  })

  it('de frente: todo en el plano de la pantalla (z = 0)', () => {
    expect(WORM_SHAPE.rest.every(([, , z]) => z === 0)).toBe(true)
  })
})
