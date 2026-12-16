import { BackSide, FrontSide, Mesh, Plane, PointLight, Raycaster, Vector2, Vector3 } from 'three'
import type { BufferGeometry, Camera, Material, Object3D } from 'three'
import { createJellyMaterial, type JellyUniforms } from '@/features/runner/jellyMaterial'
import { GroundShadow } from '@/features/runner/shadow'
import { createPlate } from './plateMesh'
import { WORM, WORM_LOOK } from './worm.config'

const { lights: L } = WORM
/** Gominola rosa: capa exterior y capa interior (cara de atrás, más tenue), como el corredor. */
export const wormMaterials = (uniforms: JellyUniforms): readonly [Material, Material] => [
  createJellyMaterial(uniforms, FrontSide, 1, WORM_LOOK),
  createJellyMaterial(uniforms, BackSide, WORM_LOOK.back, WORM_LOOK),
]

/** Capa exterior + interior (cara de atrás) del tubo, como el corredor. */
export const tubeMeshes = (geometry: BufferGeometry, [front, back]: readonly [Material, Material]): Mesh[] => [
  Object.assign(new Mesh(geometry, front), { renderOrder: 2, castShadow: true, frustumCulled: false }),
  Object.assign(new Mesh(geometry, back), { renderOrder: 1, frustumCulled: false }),
]

/** Lo que rodea a la lombriz: plato de cristal, sombra en el suelo y luces de color. */
export const wormScenery = (uniforms: JellyUniforms): { readonly objects: Object3D[]; readonly dispose: () => void } => {
  const plate = createPlate()
  const shadow = new GroundShadow()
  const lights = wormLights(uniforms)
  return {
    objects: [plate.group, shadow, ...lights],
    dispose: () => {
      plate.dispose()
      shadow.release()
      lights.forEach((l) => l.dispose())
    },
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

const FLOOR = new Plane(new Vector3(0, 1, 0), 0)
const caster = new Raycaster()
const ndc = new Vector2()
const hit = new Vector3()

/** Punto del suelo (y = 0) bajo el cursor (NDC del lienzo), o null. */
export const floorHit = (camera: Camera, pointer: { x: number; y: number }): Vector3 | null => {
  caster.setFromCamera(ndc.set(pointer.x, pointer.y), camera)
  return caster.ray.intersectPlane(FLOOR, hit)
}
