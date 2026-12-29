import type { Material, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D } from 'three'
import { DAVID } from './david.config'
import { applyGlass, isGlass } from './glass'
import { applySurface } from './surfaces'
import { SURFACES } from './surfaces.config'

/**
 * Oculta los nodos de `hidden`; sombras solo en la oficina; pantallas y sol (sin
 * luz, color por vértice) más brillantes; cristal, retoques y superficies procedurales.
 */
export const prepareModel = (model: Object3D, shadows: boolean, hidden: readonly string[]): void => {
  model.traverse((o) => {
    if (hidden.includes(o.name)) o.visible = false
    const mesh = o as Mesh
    if (!mesh.isMesh) return
    const mat = mesh.material as Material
    if (isGlass(mat)) return applyGlass(mesh)
    if (shadows) mesh.castShadow = mesh.receiveShadow = !mat.transparent
    const basic = mat as MeshBasicMaterial
    if (basic.isMeshBasicMaterial) basic.color.setScalar(DAVID.glow)
    const tweak = DAVID.materials[mat.name]
    if (tweak) (mat as MeshStandardMaterial).roughness = tweak.roughness
    const surface = SURFACES[mat.name]
    if (surface) applySurface(mat, surface)
  })
}

/** Libera lo que creamos nosotros: luces y Reflector tienen dispose; cielo y conos, malla. */
export const release = (o: Object3D): void => {
  const own = o as Object3D & { dispose?: () => void }
  if (own.dispose) return own.dispose()
  const mesh = o as Mesh
  if (!mesh.isMesh) return
  mesh.geometry.dispose()
  ;(mesh.material as Material).dispose()
}
