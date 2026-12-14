import { Color, FrontSide, MeshBasicMaterial, MeshPhysicalMaterial, Vector3, type Side } from 'three'
import {
  DEPTH_SKINNING,
  DEPTH_VERTEX_HEAD,
  fragmentTail,
  GLSL_COMMON,
  VERTEX_HEAD,
  VERTEX_SKINNING,
} from './jellyShader'
import { LOOK } from './runner.config'

/** Uniforms compartidos por todas las capas de la gominola (se actualizan por frame). */
export const createJellyUniforms = () => ({
  uTime: { value: 0 },
  uWobble: { value: 0 },
  /** Luces de color que atraviesan el cuerpo: posición y color×intensidad. */
  uLP: { value: [new Vector3(), new Vector3()] },
  uLC: { value: [new Color(), new Color()] },
  uSunDir: { value: new Vector3(0, 1, 0) },
  uSunCol: { value: new Color() },
})

export type JellyUniforms = ReturnType<typeof createJellyUniforms>

/**
 * Material gominola: físico (barniz, brillo húmedo) + translucidez, burbujas
 * y opacidad según grosor y borde. `side` BackSide = capa interior que deja
 * ver el volumen a través del cuerpo (más tenue: `alphaMul`).
 */
export const createJellyMaterial = (uniforms: JellyUniforms, side: Side, alphaMul: number): MeshPhysicalMaterial => {
  const material = new MeshPhysicalMaterial({
    color: LOOK.color,
    roughness: LOOK.roughness,
    metalness: 0,
    clearcoat: LOOK.clearcoat,
    clearcoatRoughness: 0.05,
    sheen: 0.5,
    sheenRoughness: 0.8,
    sheenColor: 0xffffff,
    envMapIntensity: 0.6,
    transparent: true,
    depthWrite: side === FrontSide,
    side,
  })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader =
      VERTEX_HEAD + GLSL_COMMON + shader.vertexShader.replace('#include <skinning_vertex>', VERTEX_SKINNING)
    shader.fragmentShader =
      GLSL_COMMON + shader.fragmentShader.replace('#include <dithering_fragment>', fragmentTail(alphaMul))
  }
  // Clave de caché propia: front y back compilan programas distintos.
  material.customProgramCacheKey = () => `jelly-${side}-${alphaMul}`
  return material
}

/**
 * Pre-paso de profundidad: escribe solo la profundidad del cuerpo (sin color)
 * antes de la capa frontal, que así pinta únicamente la superficie más
 * cercana. Sin él, al cruzarse piernas y brazos el orden fijo de triángulos
 * hace que la extremidad de atrás aparezca y desaparezca encima de la de
 * delante (se ve "caminar mal"). Transparent: va en la lista transparente,
 * ordenada por renderOrder (después de la capa interior).
 */
export const createJellyDepthMaterial = (uniforms: JellyUniforms): MeshBasicMaterial => {
  // polygonOffset: un pelo más atrás, para que la capa frontal (misma
  // geometría, otro programa) nunca pierda el test de profundidad por redondeo.
  const material = new MeshBasicMaterial({
    colorWrite: false,
    transparent: true,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uTime: uniforms.uTime, uWobble: uniforms.uWobble })
    shader.vertexShader =
      DEPTH_VERTEX_HEAD + shader.vertexShader.replace('#include <skinning_vertex>', DEPTH_SKINNING)
  }
  material.customProgramCacheKey = () => 'jelly-depth'
  return material
}
