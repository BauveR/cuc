import { describe, expect, it } from 'vitest'
import { Group, Mesh, MeshStandardMaterial } from 'three'
import { mountDavidScene } from './mountScene'

const node = (name: string): Group => {
  const group = new Group()
  group.name = name
  group.add(new Mesh(undefined, new MeshStandardMaterial()))
  return group
}

describe('mountDavidScene', () => {
  it('la oficina no muestra el visor de RV; el busto sigue visible', () => {
    const model = new Group()
    const [david, visor] = [node('David'), node('VisorRV')]
    model.add(david, visor)
    const scene = mountDavidScene('office', model)
    scene.attach()
    expect(visor.visible).toBe(false)
    expect(david.visible).toBe(true)
    expect(scene.scene.children).toContain(model)
    scene.dispose()
    expect(scene.scene.children).not.toContain(model)
  })
})
