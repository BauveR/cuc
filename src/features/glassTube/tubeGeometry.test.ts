import { describe, expect, it } from 'vitest'
import { BufferAttribute, BufferGeometry, Vector3 } from 'three'
import { TUBE } from './tube.config'
import { axis, buildTube } from './tubeGeometry'

const bounds = (p: Float32Array) => {
  const min = [Infinity, Infinity, Infinity]
  const max = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < p.length; i++) {
    const c = i % 3
    min[c] = Math.min(min[c] ?? 0, p[i] ?? 0)
    max[c] = Math.max(max[c] ?? 0, p[i] ?? 0)
  }
  return { min, max }
}

describe('tubo del monograma', () => {
  it('el eje recorre el SVG de arriba (x 41) a abajo (x 7) pasando por el centro (x 24)', () => {
    const points = axis(TUBE.radius, 8)
    expect(points[0]?.slice(0, 2)).toEqual([41, TUBE.radius])
    expect(points.at(-1)?.slice(0, 2)).toEqual([7, 98 - TUBE.radius])
    expect(points.some(([x]) => x === 24)).toBe(true)
  })

  it('mide TUBE.height de alto, centrado en el origen, y 48/98 de ancho', () => {
    const { min, max } = bounds(buildTube(TUBE.radius).positions)
    expect(max[1]).toBeCloseTo(1, 5)
    expect(min[1]).toBeCloseTo(-1, 5)
    expect(max[0]).toBeCloseTo(24 * (2 / 98), 2)
    expect(min[0]).toBeCloseTo(-24 * (2 / 98), 2)
    expect(max[2]).toBeCloseTo(-(min[2] ?? 0), 5) // simétrico en profundidad
  })

  it('malla cerrada: índices válidos y normales hacia fuera', () => {
    const { positions, indices } = buildTube(TUBE.radius)
    const vertices = positions.length / 3
    expect(Math.max(...indices)).toBe(vertices - 1)
    expect(indices.length % 3).toBe(0)

    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(positions, 3))
    g.setIndex(new BufferAttribute(indices, 1))
    g.computeVertexNormals()
    // Comparando con el filamento (mismo eje, más fino): la normal apunta lejos del eje.
    const core = buildTube(TUBE.neonRadius).positions
    const n = g.getAttribute('normal')
    let outward = 0
    const ring = TUBE.mesh.sides
    for (let v = 1; v < vertices - 1; v += 7) {
      const p = new Vector3().fromArray(positions, v * 3)
      const c = new Vector3().fromArray(core, v * 3)
      const normal = new Vector3(n.getX(v), n.getY(v), n.getZ(v))
      if (normal.dot(p.sub(c)) > 0) outward++
    }
    expect(outward / Math.floor((vertices - 2) / 7)).toBeGreaterThan(0.98)
    expect(ring).toBeGreaterThan(8)
  })

  it('pesa poco: menos de 12.000 vértices', () => {
    expect(buildTube(TUBE.radius).positions.length / 3).toBeLessThan(12_000)
  })
})
