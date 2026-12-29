import { describe, expect, it } from 'vitest'
import { Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial } from 'three'
import { GLASS } from './glass.config'
import { prepareModel } from './modelPrep'

const mesh = (material: string): Mesh => {
  const mat = new MeshStandardMaterial()
  mat.name = material
  return new Mesh(undefined, mat)
}

describe('cristal del David', () => {
  it('busto y pedestal son cristal con transmisión y sin sombras', () => {
    const [bust, pedestal, desk] = [mesh('Piedra'), mesh('Piedra'), mesh('Mesa')]
    const model = new Group().add(bust, pedestal, desk)
    prepareModel(model, true, [])
    const glass = bust.material as MeshPhysicalMaterial
    expect(glass.isMeshPhysicalMaterial).toBe(true)
    expect(glass.transmission).toBe(1)
    expect((pedestal.material as MeshPhysicalMaterial).transmission).toBe(1)
    expect(bust.castShadow).toBe(false)
    expect(desk.castShadow).toBe(true)
  })

  it('compensa la escala de la malla cuantizada en el grosor', () => {
    const bust = mesh('Piedra')
    bust.scale.setScalar(0.001)
    prepareModel(new Group().add(bust), true, [])
    expect((bust.material as MeshPhysicalMaterial).thickness).toBeCloseTo(GLASS.thickness / 0.001)
  })

  it('volver a preparar el modelo (caché de useLoader) mantiene el mismo cristal', () => {
    const bust = mesh('Piedra')
    const model = new Group().add(bust)
    prepareModel(model, true, [])
    const first = bust.material
    prepareModel(model, true, [])
    expect(bust.material).toBe(first)
  })
})
