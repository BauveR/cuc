import { PointLight } from 'three'
import type { JellyUniforms } from './jellyMaterial'
import { RUNNER } from './runner.config'

const { blue, turquoise } = RUNNER.lights
const COLORED = [blue, turquoise] as const

/**
 * Las dos luces de color que acompañan al personaje (azul detrás, turquesa
 * delante) y su reflejo en los uniforms de translucidez del shader.
 */
export class RunnerLights {
  readonly list: PointLight[] = COLORED.map(({ color, intensity, offset }) => {
    const light = new PointLight(color, intensity, 6, 1.5)
    light.position.set(offset[0], offset[1], offset[2])
    return light
  })

  /** Siguen al personaje en x y en profundidad; el shader trabaja en mundo. */
  follow(x: number, z: number, uniforms: JellyUniforms): void {
    this.list.forEach((light, i) => {
      const offset = COLORED[i]?.offset ?? [0, 0, 0]
      light.position.x = x + offset[0]
      light.position.z = z + offset[2]
      const lp = uniforms.uLP.value[i]
      if (lp) light.getWorldPosition(lp)
      uniforms.uLC.value[i]?.copy(light.color).multiplyScalar(light.intensity * 0.25)
    })
  }

  dispose(): void {
    this.list.forEach((light) => light.dispose())
  }
}
