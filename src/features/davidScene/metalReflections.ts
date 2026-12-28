import { PMREMGenerator, type Mesh, type MeshStandardMaterial, type Object3D, type WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/** Por encima de esto el material se trata como metal (cromo del busto, esfera, CRT). */
const METAL = 0.5
/** El RoomEnvironment tiene focos muy intensos: a 1 el cromo se quema con el bloom. */
const INTENSITY = 0.35

/**
 * Sin entorno, un metal solo refleja negro: el busto y la esfera de cromo
 * saldrían oscuros. Les da reflejos suaves (RoomEnvironment generado en local,
 * sin HDR externo) solo a los metales: suelo y resto conservan su luz.
 * Devuelve la limpieza.
 */
export const applyMetalReflections = (gl: WebGLRenderer, roots: readonly Object3D[]): (() => void) => {
  const pmrem = new PMREMGenerator(gl)
  const target = pmrem.fromScene(new RoomEnvironment(), 0.04)
  const metals = new Set<MeshStandardMaterial>()
  for (const root of roots) {
    root.traverse((o) => {
      const mat = (o as Mesh).material as MeshStandardMaterial | undefined
      if (!(o as Mesh).isMesh || !mat?.isMeshStandardMaterial || mat.metalness < METAL) return
      mat.envMap = target.texture
      mat.envMapIntensity = INTENSITY
      mat.needsUpdate = true
      metals.add(mat)
    })
  }
  return () => {
    for (const mat of metals) mat.envMap = null
    target.dispose()
    pmrem.dispose()
  }
}
