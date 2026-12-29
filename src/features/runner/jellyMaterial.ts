import { Color, FrontSide, MeshPhysicalMaterial, Vector3, type Side } from 'three'
import { filmGlsl } from './bubbleFilm'
import { fragmentTail, GLSL_COMMON, VERTEX_HEAD, VERTEX_SKINNING, type JellyLook } from './jellyShader'
import { LOOK } from './runner.config'

/** Uniforms compartidos por todas las capas de la gominola (se actualizan por frame). */
export const createJellyUniforms = () => ({
  uTime: { value: 0 },
  uWobble: { value: 0 },
  /** Opacidad global (la salida lo desvanece). */
  uFade: { value: 1 },
  /** Luces de color que atraviesan el cuerpo: posición y color×intensidad. */
  uLP: { value: [new Vector3(), new Vector3()] },
  uLC: { value: [new Color(), new Color()] },
  uSunDir: { value: new Vector3(0, 1, 0) },
  uSunCol: { value: new Color() },
})

export type JellyUniforms = ReturnType<typeof createJellyUniforms>

/**
 * Material gominola: físico (barniz, brillo húmedo) + refracción teñida,
 * translucidez y opacidad según grosor y borde. `side` BackSide = capa interior que deja
 * ver el volumen a través del cuerpo (más tenue: `alphaMul`).
 */
export const createJellyMaterial = (
  uniforms: JellyUniforms,
  side: Side,
  alphaMul: number,
  look: JellyLook = LOOK,
): MeshPhysicalMaterial => {
  const material = new MeshPhysicalMaterial({
    color: look.color,
    roughness: look.roughness,
    metalness: 0,
    clearcoat: look.clearcoat,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1,
    transparent: true,
    depthWrite: side === FrontSide,
    side,
  })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader =
      VERTEX_HEAD + GLSL_COMMON + shader.vertexShader.replace('#include <skinning_vertex>', VERTEX_SKINNING)
    shader.fragmentShader =
      GLSL_COMMON + filmGlsl(look) + shader.fragmentShader.replace('#include <dithering_fragment>', fragmentTail(alphaMul, look))
  }
  // Clave de caché propia: front y back compilan programas distintos.
  material.customProgramCacheKey = () => `jelly-${side}-${alphaMul}-${look.shallow}-${look.deep}-${look.film}`
  return material
}
