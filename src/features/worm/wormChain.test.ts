import { describe, expect, it } from 'vitest'
import { WORM } from './worm.config'
import { WormChain, startShape, type Point } from './wormChain'

const DT = 1 / 120
const LENGTHS = Array.from({ length: 15 }, () => 0.085)
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
const run = (chain: WormChain, steps: number) => {
  let impact = 0
  for (let i = 0; i < steps; i++) impact = Math.max(impact, chain.step(DT))
  return impact
}

describe('WormChain (cuerda de gelatina)', () => {
  it('empieza arriba, en S e inclinada', () => {
    const pts = startShape(LENGTHS)
    expect(pts).toHaveLength(LENGTHS.length + 1)
    expect(Math.min(...pts.map((p) => p.y))).toBeGreaterThan(1)
    expect(pts[0]?.y).not.toBeCloseTo(pts.at(-1)?.y ?? 0)
  })

  it('cae, golpea el suelo (impacto) y se queda tumbada sobre él', () => {
    const chain = new WormChain(startShape(LENGTHS), LENGTHS)
    expect(run(chain, 240)).toBeGreaterThan(1)
    run(chain, 600)
    for (const p of chain.points) {
      expect(p.y).toBeGreaterThanOrEqual(WORM.radius - 1e-6)
      expect(p.y).toBeLessThan(WORM.radius + 0.12) // tumbada (algún bucle encima, como mucho)
    }
  })

  it('conserva la longitud de los tramos y acaba en reposo', () => {
    const chain = new WormChain(startShape(LENGTHS), LENGTHS)
    run(chain, 900)
    chain.points.slice(1).forEach((p, i) => expect(gap(p, chain.points[i] as Point)).toBeCloseTo(0.085, 2))
    const before = chain.points.map((p) => ({ ...p }))
    run(chain, 10)
    const moved = Math.max(...chain.points.map((p, i) => gap(p, before[i] as Point)))
    expect(moved).toBeLessThan(0.002)
  })

  it('un empujón la mueve hacia donde se empuja', () => {
    const chain = new WormChain(startShape(LENGTHS), LENGTHS)
    run(chain, 900)
    const x = chain.points[5]?.x ?? 0
    chain.push(5, 2, 0, DT)
    run(chain, 5)
    expect(chain.points[5]?.x).toBeGreaterThan(x)
  })
})
