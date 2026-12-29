import { Color, MeshPhysicalMaterial, Vector3, type Material, type Mesh } from 'three'
import { GLASS } from './glass.config'

const GLASS_TAG = 'davidGlass'
const scale = new Vector3()

/**
 * three multiplica el grosor por la escala de la malla, y el GLB está
 * cuantizado (vértices enteros, escala ~0,0002): sin compensarlo el cristal
 * tendría menos de un milímetro y no refractaría ni teñiría.
 */
const createGlass = (meshScale: number): MeshPhysicalMaterial => {
  const glass = new MeshPhysicalMaterial({
    color: new Color(GLASS.color),
    metalness: 0,
    roughness: GLASS.roughness,
    transmission: 1,
    ior: GLASS.ior,
    thickness: GLASS.thickness / meshScale,
    attenuationColor: new Color(GLASS.attenuationColor),
    attenuationDistance: GLASS.attenuationDistance,
    specularIntensity: GLASS.specular,
  })
  glass.name = GLASS_TAG
  glass.userData[GLASS_TAG] = true
  return glass
}

/** ¿Es el material del GLB que debe ser cristal (o ya lo es)? */
export const isGlass = (material: Material): boolean =>
  material.userData[GLASS_TAG] === true || material.name === GLASS.material

/**
 * Pone el cristal en la malla (busto y pedestal: mismo aspecto, un material
 * por malla porque cada una tiene su escala). El modelo es de la caché de
 * useLoader: si ya es cristal no se toca. Sin sombras: un cristal así apenas da.
 */
export const applyGlass = (mesh: Mesh): void => {
  mesh.castShadow = mesh.receiveShadow = false
  if ((mesh.material as Material).userData[GLASS_TAG]) return
  mesh.updateWorldMatrix(true, false)
  scale.setFromMatrixScale(mesh.matrixWorld)
  mesh.material = createGlass(scale.x || 1)
}
