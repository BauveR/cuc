import { PMREMGenerator, type Scene, type WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/**
 * Reflejos suaves (RoomEnvironment, generado en local: sin HDR externo)
 * para que el barniz de la gominola brille. Devuelve la limpieza.
 */
export const applyRoomEnvironment = (gl: WebGLRenderer, scene: Scene): (() => void) => {
  const pmrem = new PMREMGenerator(gl)
  const target = pmrem.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = target.texture
  return () => {
    scene.environment = null
    target.dispose()
    pmrem.dispose()
  }
}
