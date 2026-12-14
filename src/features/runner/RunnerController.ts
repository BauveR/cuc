import { Group, Mesh, Plane, PlaneGeometry, Raycaster, ShadowMaterial, Vector2, Vector3, type Camera } from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { ExitRun } from './exitRun'
import { createJellyUniforms } from './jellyMaterial'
import { RunnerLights } from './lights'
import { RunnerMotion } from './motion'
import { prepareRunner, type PreparedRunner } from './prepareRunner'
import { RUNNER } from './runner.config'
import type { StageRead } from './stage'
import type { RunnerInput } from './usePointerInput'

const { sun } = RUNNER.lights
const FLOOR = new Plane(new Vector3(0, 0, 1), 0)
const SHADOW = 0.1

/**
 * Personaje + luces de color + sombra, fuera de React. `tick`: sube o baja
 * todo al suelo de la sección (stage.ts), lee el puntero (x en el plano del
 * personaje), avanza la física (RunnerMotion) y la salida hacia el fondo
 * (ExitRun), aplica la pose y actualiza los uniforms de translucidez.
 */
export class RunnerController {
  /** Raíz para la escena (su y = suelo): luces + sombra + holder (posición/giro) → jelly (deformación). */
  readonly group = new Group()
  private readonly holder = new Group()
  private readonly jelly = new Group()
  private readonly uniforms = createJellyUniforms()
  private readonly motion = new RunnerMotion()
  private readonly exit = new ExitRun()
  private readonly lights = new RunnerLights()
  private readonly runner: PreparedRunner
  private readonly shadowMaterial = new ShadowMaterial({ opacity: SHADOW })
  private readonly shadow = new Mesh(new PlaneGeometry(40, 40), this.shadowMaterial)
  private readonly caster = new Raycaster()
  private readonly ndc = new Vector2()
  private readonly hit = new Vector3()

  constructor(gltf: GLTF) {
    this.runner = prepareRunner(gltf, this.uniforms)
    this.jelly.add(this.runner.root)
    this.holder.add(this.jelly)
    this.shadow.rotation.x = -Math.PI / 2
    this.shadow.receiveShadow = true
    this.group.add(...this.lights.list, this.shadow, this.holder)
    this.uniforms.uSunDir.value.set(...sun.position).normalize()
    this.uniforms.uSunCol.value.setScalar(sun.intensity * 0.5)
  }

  tick(camera: Camera, input: RunnerInput, dt: number, stage: StageRead): void {
    if (this.project(camera, 0, stage.ground)) this.group.position.y = this.hit.y
    const leaving = stage.exit > 0
    // En la salida el cursor ya no manda: corre al fondo desde donde lo dejaste.
    if (input.pointer && !leaving && this.project(camera, input.pointer.x, input.pointer.y)) {
      this.motion.targetX = this.hit.x
    }
    if (input.jumps > 0) {
      input.jumps = 0
      if (!leaving) this.motion.jump()
    }
    const pose = this.motion.step(dt)
    const out = this.exit.step(stage.exit, dt)
    this.uniforms.uTime.value += dt
    this.uniforms.uWobble.value = pose.wobble
    this.uniforms.uFade.value = out.fade
    this.shadowMaterial.opacity = SHADOW * out.fade
    this.group.visible = out.fade > 0

    this.holder.position.set(pose.x, pose.y, out.z)
    this.holder.rotation.set(0, pose.rotY + (Math.PI - pose.rotY) * out.away, 0)
    this.jelly.scale.set(pose.scaleXZ, pose.scaleY, pose.scaleXZ)
    this.jelly.rotation.set(pose.lean, 0, 0)
    this.runner.run.timeScale = Math.max(pose.timeScale, out.timeScale)
    this.runner.mixer.update(dt)
    if (this.runner.head) this.runner.head.rotation.x += pose.head
    this.lights.follow(pose.x, out.z, this.uniforms)
  }

  /** Punto de pantalla (NDC) → plano del personaje (z = 0); deja el resultado en `hit`. */
  private project(camera: Camera, x: number, y: number): boolean {
    this.ndc.set(x, y)
    this.caster.setFromCamera(this.ndc, camera)
    return this.caster.ray.intersectPlane(FLOOR, this.hit) !== null
  }

  dispose(): void {
    this.runner.dispose()
    this.lights.dispose()
    this.shadow.geometry.dispose()
    this.shadowMaterial.dispose()
  }
}
