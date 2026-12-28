import { Color, type Material, type MeshStandardMaterial } from 'three'
import { injectSurface } from './surfaceShader'
import type { Surface } from './surfaces.config'

const PATCHED = 'davidSurface'

/**
 * Da a un material del GLB su superficie procedural. El material es de la caché
 * de useLoader y se comparte entre montajes: se marca para no parchearlo dos veces.
 */
export const applySurface = (material: Material, surface: Surface): void => {
  const mat = material as MeshStandardMaterial
  if (!mat.isMeshStandardMaterial || mat.userData[PATCHED]) return
  mat.userData[PATCHED] = true
  const uniforms = {
    uSurfScale: { value: surface.scale },
    uSurfBump: { value: surface.bump },
    uSurfRough: { value: surface.rough },
    uSurfTint: { value: surface.tint },
    uSurfVein: { value: new Color(surface.vein ?? '#ffffff') },
  }
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    injectSurface(shader, surface.kind)
  }
  // Mismo onBeforeCompile para todos: sin esto three reutilizaría el programa de otro tipo.
  mat.customProgramCacheKey = () => `${PATCHED}-${surface.kind}`
  mat.needsUpdate = true
}
