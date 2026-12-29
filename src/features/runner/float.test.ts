import { describe, expect, it } from 'vitest'
import { SpaceFloat } from './float'
import { RUNNER } from './runner.config'

const DT = 1 / 60
const run = (f: SpaceFloat, tx: number, ty: number, frames: number, settle = false) => {
  let pose = f.step(tx, ty, 0, settle)
  for (let i = 0; i < frames; i++) pose = f.step(tx, ty, DT, settle)
  return pose
}

describe('SpaceFloat', () => {
  it('llega al objetivo con inercia: se pasa un poco y vuelve', () => {
    const f = new SpaceFloat()
    let max = 0
    for (let i = 0; i < 600; i++) max = Math.max(max, f.step(1, 0, DT).x)
    expect(max).toBeGreaterThan(1) // sobrepasa (sin frenar en seco)
    expect(f.x).toBeCloseTo(1, 0)
  })

  it('no supera la velocidad máxima', () => {
    const f = new SpaceFloat()
    for (let i = 0; i < 30; i++) {
      const p = f.step(50, 50, DT)
      expect(Math.hypot(p.vx, p.vy)).toBeLessThanOrEqual(RUNNER.float.maxSpeed + 1e-9)
    }
  })

  it('gira sobre su eje sin parar y se inclina al moverse', () => {
    const f = new SpaceFloat()
    const a = run(f, 0, 0, 60)
    const b = run(f, 2, 0, 30)
    expect(b.rotY).toBeGreaterThan(a.rotY + 0.3)
    expect(b.rotZ).toBeLessThan(0) // se mueve a la derecha: alabea
  })

  it('entra desde arriba bajando', () => {
    const f = new SpaceFloat()
    f.enter(0.5, 3)
    const p = f.step(0, 0, DT)
    expect(p.vy).toBeLessThan(0)
    expect(p.y).toBeLessThan(3)
  })

  it('al posarse se endereza y queda de frente (vuelta entera)', () => {
    const f = new SpaceFloat()
    run(f, 0, 0, 100)
    const p = run(f, 0, 0, 300, true)
    const turns = p.rotY / (Math.PI * 2)
    expect(turns).toBeCloseTo(Math.round(turns), 2)
    expect(Math.abs(p.rotX) + Math.abs(p.rotZ)).toBeLessThan(0.01)
  })

  it('sin animación se coloca derecho en su sitio', () => {
    const f = new SpaceFloat()
    f.place(0.3, -0.2)
    expect(f.step(0.3, -0.2, 0)).toMatchObject({ x: 0.3, y: -0.2, rotY: 0 })
  })

  it('al posarse se queda encima, baja sin rebote y toca el suelo', () => {
    const f = new SpaceFloat()
    f.place(1, -2)
    let lowest = Infinity
    let frames = 0
    while (!f.arrived && frames++ < 600) lowest = Math.min(lowest, f.step(0, 0, DT, true).y)
    expect(f.arrived).toBe(true)
    expect(lowest).toBeGreaterThan(-2 - 1e-6) // no se mete bajo el suelo al bajar…
    expect(Math.abs(f.vy)).toBeLessThan(0.3) // …y llega despacio
    expect(f.y).toBeGreaterThanOrEqual(-RUNNER.float.arrive)
  })
})
