import { describe, expect, it } from 'vitest'
import { Group, Mesh, MeshStandardMaterial, Texture } from 'three'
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
  it('synthwave: el suelo del GLB se oculta y lo sustituye un espejo', () => {
    const model = new Group()
    const floor = node('Suelo')
    model.add(floor)
    const scene = mountDavidScene('synthwave', model)
    scene.attach()
    expect(floor.visible).toBe(false)
    expect(scene.scene.getObjectByName('MirrorFloor')).toBeDefined()
    scene.dispose()
  })

  it('usa el entorno horneado más cercano al progreso', () => {
    const scene = mountDavidScene('synthwave', new Group())
    const envs = [0, 1, 2, 3].map(() => new Texture())
    scene.setEnvironments(envs, 0.5)
    scene.update(0)
    expect(scene.scene.environment).toBe(envs[0])
    scene.update(0.7)
    expect(scene.scene.environment).toBe(envs[2])
    expect(scene.scene.environmentIntensity).toBe(0.5)
    scene.setEnvironments([], 0)
    scene.update(1)
    expect(scene.scene.environment).toBeNull()
  })
})
