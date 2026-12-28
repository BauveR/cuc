import { PMREMGenerator, Vector3, Vector4, type WebGLRenderTarget, type WebGLRenderer } from 'three'
import type { DavidScene } from './mountScene'

/** Desde dónde se fotografía el entorno y en cuántos momentos del recorrido. */
export interface EnvironmentConfig {
  readonly position: readonly [number, number, number]
  /** 1 = cielo fijo; >1 = el cielo cambia y se hornea en varios momentos. */
  readonly stops: number
  /** Cuánto ilumina y se refleja el entorno en los materiales. */
  readonly intensity: number
}

/**
 * Reflejos con el propio mundo: hornea (PMREM) la escena entera —cielo,
 * sol, neones, palmeras— vista desde `position`, una vez por cada momento
 * del recorrido (el synthwave pasa de naranja a noche), y se los entrega a
 * la escena, que usa el más cercano a su progreso. Así el cromo refleja el
 * sol y los neones en vez de un estudio genérico. Devuelve la limpieza.
 */
export const bakeEnvironment = (gl: WebGLRenderer, david: DavidScene, config: EnvironmentConfig): (() => void) => {
  // El horneado (y el Reflector, que se dibuja dentro) toca viewport y tijera
  // del renderer: sin restaurarlos, parte del lienzo deja de redibujarse.
  const viewport = gl.getViewport(new Vector4())
  const scissor = gl.getScissor(new Vector4())
  const scissorTest = gl.getScissorTest()
  const pmrem = new PMREMGenerator(gl)
  const position = new Vector3(...config.position)
  const targets: WebGLRenderTarget[] = []
  for (let i = 0; i < config.stops; i++) {
    david.update(config.stops === 1 ? 0 : i / (config.stops - 1))
    targets.push(pmrem.fromScene(david.scene, 0.02, 0.1, 400, { position }))
  }
  david.setEnvironments(
    targets.map((t) => t.texture),
    config.intensity,
  )
  david.update(0)
  gl.setRenderTarget(null)
  gl.setViewport(viewport)
  gl.setScissor(scissor)
  gl.setScissorTest(scissorTest)
  return () => {
    david.setEnvironments([], 0)
    for (const t of targets) t.dispose()
    pmrem.dispose()
  }
}
