import { Group, type Camera } from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RunnerBody } from './body'
import { SpaceFloat } from './float'
import { floatTarget } from './floatTarget'
import { FloorProjector } from './floor'
import { ArmGestures } from './gestures'
import { createJellyUniforms } from './jellyMaterial'
import { RunnerLights } from './lights'
import { prepareRunner, type PreparedRunner } from './prepareRunner'
import { RUNNER } from './runner.config'
import type { StageRead } from './stage'
import type { RunnerInput } from './usePointerInput'

const { lights, journey: J } = RUNNER
/** Con reduced-motion (dt = 0) no sigue al cursor: se queda en su reposo. */
const STILL: RunnerInput = { pointer: null }

/**
 * Personaje + luces, fuera de React. Flota en gravedad cero (SpaceFloat) tras
 * el cursor en su zona: el hero (tamaño entero) o, cuando llega, la sección
 * de destino (más pequeño). Al cambiar de zona sigue flotando desde donde
 * está. `tick` dice si va por encima del contenido (en la sección).
 */
export class RunnerController {
  /** Raíz para la escena (su y = reposo de la zona): luces + cuerpo. */
  readonly group = new Group()
  private readonly body: RunnerBody
  private readonly uniforms = createJellyUniforms()
  private readonly space = new SpaceFloat()
  private readonly lights = new RunnerLights()
  private readonly floor = new FloorProjector()
  private readonly runner: PreparedRunner
  /** Gestos (saludo, brazos y piernas sueltos): `arms.greet()` saluda. */
  readonly arms: ArmGestures
  private size = 1
  /** Zona y origen del fotograma anterior (null = aún sin colocar). */
  private inDrop = false
  private y0: number | null = null

  constructor(gltf: GLTF) {
    this.runner = prepareRunner(gltf, this.uniforms)
    this.arms = new ArmGestures(...this.runner.arms, this.runner.legs)
    this.body = new RunnerBody(this.runner.root)
    // Sin carrera: con peso 0 el mixer deja todo el esqueleto en el reposo del
    // GLB (no en el primer fotograma de la zancada) y FloatLimbs pone la pose.
    this.runner.run.timeScale = 0
    this.runner.run.setEffectiveWeight(0)
    this.group.add(...this.lights.list, this.body.holder)
    this.uniforms.uSunDir.value.set(...lights.sun.position).normalize()
    this.uniforms.uSunCol.value.setScalar(lights.sun.intensity * 0.5)
  }

  tick(camera: Camera, input: RunnerInput, dt: number, stage: StageRead): boolean {
    const inDrop = stage.drop.active
    const goal = inDrop ? J.dropSize : 1
    this.size = dt === 0 ? goal : this.size + (goal - this.size) * Math.min(1, dt * J.sizeRate)
    this.body.holder.scale.setScalar(this.size)
    const target = floatTarget(this.floor, camera, inDrop ? stage.drop : stage.hero, dt > 0 ? input : STILL, 2 * this.body.center * this.size)
    if (this.y0 === null || dt === 0) this.space.place(target.x, target.y)
    else if (inDrop !== this.inDrop) this.space.shift(this.y0 - target.y0) // misma posición en pantalla
    this.inDrop = inDrop
    this.y0 = target.y0
    this.group.position.y = target.y0
    const pose = this.space.step(target.x, target.y, dt)
    this.uniforms.uTime.value += dt
    this.runner.update(dt) // antes de los giros procedurales: el mixer los pisaría
    this.body.float(pose.x, pose.y, pose.rotX, pose.rotY, pose.rotZ)
    this.arms.step(pose, dt)
    this.uniforms.uWobble.value = Math.min(Math.hypot(pose.vx, pose.vy) * 0.003, 0.008)
    this.lights.follow(pose.x, 0, this.uniforms)
    return inDrop
  }

  dispose(): void {
    this.runner.dispose()
    this.lights.dispose()
  }
}
