import {
  Group,
  Mesh,
  Plane,
  PlaneGeometry,
  PointLight,
  Raycaster,
  ShadowMaterial,
  Vector2,
  Vector3,
  type Camera,
} from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createJellyUniforms } from './jellyMaterial'
import { RunnerMotion } from './motion'
import { prepareRunner, type PreparedRunner } from './prepareRunner'
import { RUNNER } from './runner.config'
import type { RunnerInput } from './usePointerInput'

const { blue, turquoise, sun } = RUNNER.lights
const COLORED = [blue, turquoise] as const
const FLOOR = new Plane(new Vector3(0, 0, 1), 0)

/**
 * Personaje + las dos luces de color que lo acompañan + su sombra, fuera de
 * React. `tick`: sube o baja todo al suelo de la sección (`groundNdc`, ver
 * stage.ts), lee el puntero (x en el plano del personaje), avanza la física
 * (RunnerMotion), aplica la pose y actualiza los uniforms de translucidez.
 */
export class RunnerController {
  /** Raíz para la escena (su y = suelo): luces + sombra + holder (posición/giro) → jelly (deformación). */
  readonly group = new Group()
  private readonly holder = new Group()
  private readonly jelly = new Group()
  private readonly uniforms = createJellyUniforms()
  private readonly motion = new RunnerMotion()
  private readonly runner: PreparedRunner
  private readonly lights: PointLight[]
  private readonly shadow = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ opacity: 0.1 }))
  private readonly caster = new Raycaster()
  private readonly ndc = new Vector2()
  private readonly hit = new Vector3()

  constructor(gltf: GLTF) {
    this.runner = prepareRunner(gltf, this.uniforms)
    this.lights = COLORED.map(({ color, intensity, offset }) => {
      const light = new PointLight(color, intensity, 6, 1.5)
      light.position.set(offset[0], offset[1], offset[2])
      return light
    })
    this.jelly.add(this.runner.root)
    this.holder.add(this.jelly)
    this.shadow.rotation.x = -Math.PI / 2
    this.shadow.receiveShadow = true
    this.group.add(...this.lights, this.shadow, this.holder)
    this.uniforms.uSunDir.value.set(...sun.position).normalize()
    this.uniforms.uSunCol.value.setScalar(sun.intensity * 0.5)
  }

  tick(camera: Camera, input: RunnerInput, dt: number, groundNdc: number): void {
    this.ndc.set(0, groundNdc)
    this.caster.setFromCamera(this.ndc, camera)
    if (this.caster.ray.intersectPlane(FLOOR, this.hit)) this.group.position.y = this.hit.y
    if (input.pointer) {
      this.ndc.set(input.pointer.x, input.pointer.y)
      this.caster.setFromCamera(this.ndc, camera)
      if (this.caster.ray.intersectPlane(FLOOR, this.hit)) this.motion.targetX = this.hit.x
    }
    if (input.jumps > 0) {
      input.jumps = 0
      this.motion.jump()
    }
    const pose = this.motion.step(dt)
    this.uniforms.uTime.value += dt
    this.uniforms.uWobble.value = pose.wobble

    this.holder.position.set(pose.x, pose.y, 0)
    this.holder.rotation.set(0, pose.rotY, 0)
    this.jelly.scale.set(pose.scaleXZ, pose.scaleY, pose.scaleXZ)
    this.jelly.rotation.set(pose.lean, 0, 0)
    this.runner.run.timeScale = pose.timeScale
    this.runner.mixer.update(dt)
    if (this.runner.head) this.runner.head.rotation.x += pose.head

    this.lights.forEach((light, i) => {
      light.position.x = pose.x + (COLORED[i]?.offset[0] ?? 0)
      const lp = this.uniforms.uLP.value[i]
      if (lp) light.getWorldPosition(lp) // el shader trabaja en coordenadas de mundo
      this.uniforms.uLC.value[i]?.copy(light.color).multiplyScalar(light.intensity * 0.25)
    })
  }

  dispose(): void {
    this.runner.dispose()
    this.lights.forEach((light) => light.dispose())
    this.shadow.geometry.dispose()
    this.shadow.material.dispose()
  }
}
