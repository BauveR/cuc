import { BufferAttribute, PointLight } from 'three'
import type { Material, Mesh, Object3D } from 'three'
import type { JellyUniforms } from '@/features/runner/jellyMaterial'
import { WORM } from './worm.config'

const { lights: L } = WORM
/** Grosor fijo: el cuerpo es un tubo uniforme (el corredor lo mide por hueso). */
const THICK = 0.55

/** Capa exterior + interior (cara de atrás), como el corredor. Sin culling: los huesos se alejan del bind. */
export const jellify = (root: Object3D, [front, back]: readonly [Material, Material]): void => {
  const meshes: Mesh[] = []
  root.traverse((o) => {
    if ((o as Mesh).isMesh) meshes.push(o as Mesh)
  })
  for (const mesh of meshes) {
    const geo = mesh.geometry
    if (!geo.getAttribute('aThick')) {
      geo.setAttribute('aThick', new BufferAttribute(new Float32Array(geo.getAttribute('position').count).fill(THICK), 1))
    }
    Object.assign(mesh, { material: front, renderOrder: 2, castShadow: true, frustumCulled: false })
    const inner = mesh.clone()
    Object.assign(inner, { material: back, renderOrder: 1, castShadow: false })
    mesh.parent?.add(inner)
  }
}

/** Luces de color fijas (rosa delante, violeta detrás) y su reflejo en los uniforms de translucidez. */
export const wormLights = (uniforms: JellyUniforms): PointLight[] => {
  uniforms.uSunDir.value.set(L.sun.position[0], L.sun.position[1], L.sun.position[2]).normalize()
  uniforms.uSunCol.value.setScalar(L.sun.intensity * 0.5)
  return [L.pink, L.violet].map(({ color, intensity, position }, i) => {
    const light = new PointLight(color, intensity, 5, 1.5)
    light.position.set(position[0], position[1], position[2])
    uniforms.uLP.value[i]?.copy(light.position)
    uniforms.uLC.value[i]?.copy(light.color).multiplyScalar(intensity * 0.25)
    return light
  })
}
