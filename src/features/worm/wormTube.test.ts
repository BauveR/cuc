import { describe, expect, it } from 'vitest'
import { Vector3 } from 'three'
import { WormTube } from './wormTube'

const R = 0.05
/** Cadena recta sobre x (de 0 a 1.2) a la altura del radio. */
const straight = Array.from({ length: 16 }, (_, i) => ({ x: i * 0.08, y: R, z: 0 }))

const ring = (tube: WormTube, i: number) => {
  const pos = tube.geometry.getAttribute('position')
  // 25 vértices por anillo; el último repite el primero (costura): se omite.
  return Array.from({ length: 24 }, (_, j) => new Vector3().fromBufferAttribute(pos, i * 25 + j))
}

describe('WormTube (cuerpo tubular liso)', () => {
  it('radio constante en el centro: un tubo, no una lombriz con anillos', () => {
    const tube = new WormTube(straight.length, R)
    tube.update(straight)
    for (const i of [30, 60, 90]) {
      const pts = ring(tube, i)
      const center = pts.reduce((a, p) => a.add(p), new Vector3()).divideScalar(pts.length)
      for (const p of pts) expect(p.distanceTo(center)).toBeCloseTo(R, 3)
    }
  })

  it('puntas redondeadas: el radio se cierra en los extremos', () => {
    const tube = new WormTube(straight.length, R)
    tube.update(straight)
    const spread = (i: number) => Math.max(...ring(tube, i).map((p) => Math.abs(p.y - R)))
    expect(spread(0)).toBeLessThan(R * 0.1)
    expect(spread(120)).toBeLessThan(R * 0.1)
    expect(spread(60)).toBeCloseTo(R, 2)
  })

  it('las caras delanteras miran hacia fuera (si no, solo se vería la capa interior)', () => {
    const tube = new WormTube(straight.length, R)
    tube.update(straight)
    const pos = tube.geometry.getAttribute('position')
    const idx = tube.geometry.getIndex()
    const tri = [0, 1, 2].map((k) => new Vector3().fromBufferAttribute(pos, idx?.getX(60 * 24 * 6 + k) ?? 0))
    const [a, b, c] = tri as [Vector3, Vector3, Vector3]
    const face = b.clone().sub(a).cross(c.clone().sub(a))
    const center = new Vector3(a.x, R, 0)
    expect(face.dot(a.clone().sub(center))).toBeGreaterThan(0)
  })

  it('normales unitarias y sigue a la cadena al moverse', () => {
    const tube = new WormTube(straight.length, R)
    tube.update(straight.map((p) => ({ ...p, y: p.y + 1 })))
    const nor = tube.geometry.getAttribute('normal')
    for (let k = 0; k < nor.count; k += 97) expect(new Vector3().fromBufferAttribute(nor, k).length()).toBeCloseTo(1, 4)
    const mid = ring(tube, 60).reduce((a, p) => a.add(p), new Vector3()).divideScalar(24)
    expect(mid.y).toBeCloseTo(1 + R, 2)
  })
})
