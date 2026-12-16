import { describe, expect, it } from 'vitest'
import { BufferAttribute, IcosahedronGeometry, Vector3, type BufferGeometry } from 'three'
import { smoothHeart } from './heartGeometry'

/** Esfera con la superficie rugosa (ruido por vértice), como el corazón del GLB. */
const rough = () => {
  const g = new IcosahedronGeometry(0.2, 5) // reparto uniforme de vértices (una UV-esfera se deforma en los polos)
  const pos = g.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const v = new Vector3().fromBufferAttribute(pos, i)
    v.multiplyScalar(1 + (Math.sin(i * 12.9898) * 43758.5453 - Math.floor(Math.sin(i * 12.9898) * 43758.5453) - 0.5) * 0.06)
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  g.setAttribute('skinIndex', new BufferAttribute(new Float32Array(pos.count * 4), 4))
  return g
}
/** Rugosidad: desviación de la distancia al centro respecto a su media. */
const bumpiness = (g: BufferGeometry) => {
  const pos = g.getAttribute('position')
  const v = new Vector3()
  const r = Array.from({ length: pos.count }, (_, i) => v.fromBufferAttribute(pos, i).length())
  const mean = r.reduce((a, b) => a + b, 0) / r.length
  return Math.sqrt(r.reduce((a, b) => a + (b - mean) ** 2, 0) / r.length)
}

describe('smoothHeart', () => {
  it('alisa la superficie y conserva el tamaño', () => {
    const before = rough()
    before.computeBoundingBox()
    const size = before.boundingBox?.getSize(new Vector3()).x ?? 0
    const after = smoothHeart(before)
    after.computeBoundingBox()
    expect(bumpiness(after)).toBeLessThan(bumpiness(before) * 0.7)
    expect(after.boundingBox?.getSize(new Vector3()).x).toBeCloseTo(size, 3)
  })

  it('malla simple (sin esqueleto), centrada, con normales y grosor para el shader', () => {
    const g = smoothHeart(rough())
    expect(g.getAttribute('skinIndex')).toBeUndefined()
    expect(g.getAttribute('normal')).toBeDefined()
    expect(g.getAttribute('aThick').getX(0)).toBe(0.5)
    g.computeBoundingBox()
    expect(g.boundingBox?.getCenter(new Vector3()).length()).toBeLessThan(1e-6)
  })
})
