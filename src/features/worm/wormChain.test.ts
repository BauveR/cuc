import { describe, expect, it } from 'vitest'
import { WORM } from './worm.config'
import { WormChain, type Point } from './wormChain'
import { liftShape } from './wormShape'

const DT = 1 / 120
const LENGTHS = Array.from({ length: 15 }, () => 0.085)
/** Arco de frente (como el modelo): sube por un lado y baja por el otro, en el plano x-y. */
const ARCH: Point[] = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 15) * Math.PI
  return { x: -Math.cos(a) * 0.17, y: Math.sin(a) * 0.55, z: 0 }
})
const startShape = () => liftShape(ARCH)
/** Suelo plano: aquí se prueba la mecánica de la cuerda (el plato tiene sus tests). */
const FLAT = () => 0
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
const run = (chain: WormChain, steps: number) => {
  let impact = 0
  for (let i = 0; i < steps; i++) impact = Math.max(impact, chain.step(DT))
  return impact
}

describe('WormChain (cuerda de gelatina)', () => {
  it('empieza con la forma del modelo, de frente, con su punto más alto a start.top', () => {
    const pts = startShape()
    expect(pts).toHaveLength(ARCH.length)
    expect(Math.max(...pts.map((p) => p.y))).toBeCloseTo(WORM.start.top)
    pts.forEach((p, i) => expect(p.x).toBeCloseTo(ARCH[i]?.x ?? 0)) // misma silueta
    expect(Math.max(...pts.map((p) => Math.abs(p.z)))).toBeLessThanOrEqual(WORM.start.sway)
  })

  it('cae, golpea el suelo (impacto) y se queda tumbada sobre él', () => {
    const chain = new WormChain(startShape(), LENGTHS, FLAT)
    expect(run(chain, 240)).toBeGreaterThan(1)
    run(chain, 600)
    for (const p of chain.points) {
      expect(p.y).toBeGreaterThanOrEqual(WORM.radius - 1e-6)
      expect(p.y).toBeLessThan(WORM.radius + 0.12) // tumbada (algún bucle encima, como mucho)
      expect(p.z).toBeLessThanOrEqual(WORM.fall.depth[1]) // no se acerca de más: no se corta abajo
    }
  })

  it('conserva la longitud de los tramos y acaba en reposo', () => {
    const chain = new WormChain(startShape(), LENGTHS, FLAT)
    run(chain, 900)
    chain.points.slice(1).forEach((p, i) => expect(gap(p, chain.points[i] as Point)).toBeCloseTo(0.085, 2))
    const before = chain.points.map((p) => ({ ...p }))
    run(chain, 10)
    const moved = Math.max(...chain.points.map((p, i) => gap(p, before[i] as Point)))
    expect(moved).toBeLessThan(0.002)
  })

  it('un empujón la mueve hacia donde se empuja', () => {
    const chain = new WormChain(startShape(), LENGTHS, FLAT)
    run(chain, 900)
    const x = chain.points[5]?.x ?? 0
    chain.push(5, 2, 0, DT)
    run(chain, 5)
    expect(chain.points[5]?.x).toBeGreaterThan(x)
    for (let i = 0; i < 30; i++) chain.push(5, 0, 3, DT) // empujada hacia la cámara
    run(chain, 60)
    expect(Math.max(...chain.points.map((p) => p.z))).toBeLessThanOrEqual(WORM.fall.depth[1] + 1e-9)
  })
})
