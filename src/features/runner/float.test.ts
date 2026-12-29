import { describe, expect, it } from 'vitest'
import { SpaceFloat } from './float'
import { RUNNER } from './runner.config'

const DT = 1 / 60
const run = (f: SpaceFloat, tx: number, ty: number, frames: number) => {
  let pose = f.step(tx, ty, 0)
  for (let i = 0; i < frames; i++) pose = f.step(tx, ty, DT)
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

  it('al cambiar de zona conserva su sitio en pantalla (solo cambia el origen)', () => {
    const f = new SpaceFloat()
    f.place(0.3, 1)
    f.shift(-2)
    expect(f.y).toBe(-1)
    expect(f.vx).toBe(0)
  })

  it('sin animación se coloca derecho en su sitio', () => {
    const f = new SpaceFloat()
    f.place(0.3, -0.2)
    expect(f.step(0.3, -0.2, 0)).toMatchObject({ x: 0.3, y: -0.2, rotY: 0 })
  })
})
