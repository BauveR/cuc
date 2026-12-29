import { Group, type Camera } from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RunnerBody } from './body'
import { SpaceFloat } from './float'
import { floatTarget, SIDE } from './floatTarget'
import { FloorProjector } from './floor'
import { ArmGestures } from './gestures'
import { createJellyUniforms } from './jellyMaterial'
import { Journey } from './journey'
import { RunnerLights } from './lights'
import { RunnerMotion } from './motion'
import { prepareRunner, type PreparedRunner } from './prepareRunner'
import { RUNNER } from './runner.config'
import { GroundShadow } from './shadow'
import type { StageRead } from './stage'
import type { RunnerInput } from './usePointerInput'

const { lights, journey: J } = RUNNER

/**
 * Personaje + luces + sombra, fuera de React. Journey decide la fase: en el hero camina
 * (RunnerMotion), fuera flota en gravedad cero (SpaceFloat). `tick` dice si va sobre el contenido.
 */
export class RunnerController {
  /** Raíz para la escena (su y = suelo): luces + sombra + cuerpo. */
  readonly group = new Group()
  private readonly body: RunnerBody
  private readonly uniforms = createJellyUniforms()
  private readonly motion = new RunnerMotion()
  private readonly space = new SpaceFloat()
  private readonly journey = new Journey()
  private readonly lights = new RunnerLights()
  private readonly floor = new FloorProjector()
  private readonly runner: PreparedRunner
  /** Gestos de los brazos (saludo, aire): `arms.greet()` saluda. */
  readonly arms: ArmGestures
  private readonly shadow = new GroundShadow()
  private arrived = false

  constructor(gltf: GLTF) {
    this.runner = prepareRunner(gltf, this.uniforms)
    this.arms = new ArmGestures(...this.runner.arms, this.runner.head, this.runner.legs)
    this.body = new RunnerBody(this.runner.root)
    this.group.add(...this.lights.list, this.shadow, this.body.holder)
    this.uniforms.uSunDir.value.set(...lights.sun.position).normalize()
    this.uniforms.uSunCol.value.setScalar(lights.sun.intensity * 0.5)
  }

  tick(camera: Camera, input: RunnerInput, dt: number, stage: StageRead): boolean {
    const heroInView = stage.home < 1 - 2 * J.returnAt
    const step = this.journey.step({ active: stage.drop.active, heroInView, arrived: this.arrived }, dt)
    if (step.landed) this.motion.land(this.space.x, this.space.vy)
    this.body.holder.scale.setScalar(step.size)
    this.uniforms.uTime.value += dt
    this.runner.update(dt) // antes de los giros procedurales: el mixer los pisaría
    if (step.phase === 'hero') this.walk(camera, input, dt, stage.home)
    else this.drift(camera, input, dt, stage, step.entered, step.size)
    input.jumps = 0
    this.lights.follow(this.body.holder.position.x, 0, this.uniforms)
    return step.phase !== 'hero'
  }

  /** De pie en el hero: persigue el cursor en horizontal y salta con un clic. */
  private walk(camera: Camera, input: RunnerInput, dt: number, ground: number): void {
    this.group.position.y = this.floor.yAt(camera, ground, 0)
    const edge = (this.floor.toFloor(camera, 1, ground)?.x ?? Infinity) - SIDE
    const hit = input.pointer ? this.floor.toFloor(camera, input.pointer.x, input.pointer.y) : null
    this.motion.targetX = Math.max(-edge, Math.min(edge, hit?.x ?? this.motion.targetX))
    if (input.jumps > 0) this.motion.jump()
    const pose = this.motion.step(dt)
    this.body.stand(pose.x, pose.y, pose.rotY, pose.scaleY, pose.scaleXZ, pose.lean)
    this.runner.run.timeScale = pose.timeScale
    if (this.runner.head) this.runner.head.rotation.x += pose.head
    this.arms.step(this.motion.velY, dt)
    this.uniforms.uWobble.value = pose.wobble
    this.shadow.visible = true
  }

  /** Flotando: sigue al cursor (o a su reposo); en `fly` vuelve a su sitio en el hero, derecho. */
  private drift(camera: Camera, input: RunnerInput, dt: number, stage: StageRead, entered: boolean, size: number) {
    const fly = this.journey.phase === 'fly'
    const target = floatTarget(this.floor, camera, stage, input, 2 * this.body.center * size, this.motion.targetX, fly)
    this.group.position.y = target.y0
    if (dt === 0) this.space.place(target.x, target.y)
    else if (entered) this.space.enter(target.entry.x, target.entry.y)
    const pose = this.space.step(target.x, target.y, dt, fly)
    this.arrived = fly && this.space.arrived
    this.body.float(pose.x, pose.y, pose.rotX, pose.rotY, pose.rotZ)
    this.runner.run.timeScale = 0 // sin carrera: brazos y piernas sueltos (FloatLimbs)
    this.arms.step(0, dt, false, this.space.descending ? null : pose) // al bajar, piernas a su sitio
    this.uniforms.uWobble.value = Math.min(Math.hypot(pose.vx, pose.vy) * 0.003, 0.008)
    this.shadow.visible = false // su plano infinito lo taparía al flotar al otro lado
  }

  dispose(): void {
    this.runner.dispose()
    this.lights.dispose()
    this.shadow.release()
  }
}
