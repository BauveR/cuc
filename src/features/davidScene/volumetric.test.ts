import { describe, expect, it } from 'vitest'
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, Vector2 } from 'three'
import { sunOnScreen } from './godRays'
import { createLightCones } from './lightCones'
import { VOLUMETRIC } from './volumetric.config'

const named = (name: string, y: number) => {
  const material = new MeshStandardMaterial()
  material.name = name
  const mesh = new Mesh(new BoxGeometry(0.2, 0.2, 0.2), material)
  mesh.position.y = y
  return mesh
}

describe('createLightCones', () => {
  it('pone un cono por bombilla, del foco hasta la mesa de su flexo', () => {
    const cones = VOLUMETRIC.office.cones
    if (!cones) throw new Error('la oficina debe tener conos')
    const desk = new Group()
    desk.add(named(cones.surface, 0.8), named(cones.bulb, 1.6))
    const model = new Group()
    model.add(desk)
    const [cone, extra] = createLightCones(model, cones)
    expect(extra).toBeUndefined()
    expect(cone?.position.y).toBeCloseTo(1.6)
    cone?.geometry.computeBoundingBox()
    // Base sobre la mesa: de 1,6 (foco) a 0,9 (cara de arriba de la mesa).
    expect(cone?.geometry.boundingBox?.min.y).toBeCloseTo(-0.7)
  })
})

describe('sunOnScreen', () => {
  const camera = new PerspectiveCamera(50, 1, 0.1, 100)
  camera.updateMatrixWorld()
  const out = new Vector2()

  it('sol delante y en el centro: visible del todo', () => {
    expect(sunOnScreen([0, 0, -10], camera, out)).toBe(1)
    expect(out.x).toBeCloseTo(0.5)
    expect(out.y).toBeCloseTo(0.5)
  })

  it('detrás de la cámara o muy fuera del encuadre: sin rayos', () => {
    expect(sunOnScreen([0, 0, 10], camera, out)).toBe(0)
    expect(sunOnScreen([40, 0, -10], camera, out)).toBe(0)
  })
})
