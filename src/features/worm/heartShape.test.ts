import { describe, expect, it } from 'vitest'
import { Vector3 } from 'three'
import { createHeartGeometry } from './heartShape'

describe('createHeartGeometry (corazón de gominola generado)', () => {
  const geo = createHeartGeometry(0.3)
  geo.computeBoundingBox()
  const size = geo.boundingBox?.getSize(new Vector3()) ?? new Vector3()

  it('del ancho del modelo original, abultado de canto y centrado', () => {
    expect(size.x).toBeCloseTo(0.45, 3)
    expect(size.y).toBeGreaterThan(0.35) // forma de corazón (casi tan alto como ancho)
    expect(size.z).toBeGreaterThan(0.15) // almohadilla: no es plano como el GLB (0.11)
    expect(geo.boundingBox?.getCenter(new Vector3()).length()).toBeLessThan(1e-6)
  })

  it('ligero: menos de 1.6k vértices (el GLB simplificado tenía 3.3k), con normales y grosor', () => {
    expect(geo.getAttribute('position').count).toBeLessThan(1600)
    expect(geo.getAttribute('normal')).toBeDefined()
    expect(geo.getAttribute('aThick').getX(0)).toBeCloseTo(0.3)
  })
})
