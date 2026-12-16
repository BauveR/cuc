import { Group, type Camera } from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { ExitRun } from './exitRun'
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

const { sun } = RUNNER.lights
/** Margen sobre el borde superior desde el que cae, y a los lados (medio cuerpo). */
const ABOVE = 0.15
const SIDE = 0.35
/** Sin animación (reduced-motion) no corre al fondo: pose normal. */
const STILL = { z: 0, away: 0, fade: 1, timeScale: 0 }

/**
 * Personaje + luces de color + sombra, fuera de React. `tick`: el viaje
 * (Journey) decide la fase; el grupo sube o baja al suelo de la sección en
 * la que está; física (RunnerMotion), salida al fondo (ExitRun), caída y
 * brazos (ArmLift). Devuelve si debe ir por encima del contenido.
 */
export class RunnerController {
  /** Raíz para la escena (su y = suelo): luces + sombra + holder (posición/giro) → jelly (deformación). */
  readonly group = new Group()
  private readonly holder = new Group()
  private readonly jelly = new Group()
  private readonly uniforms = createJellyUniforms()
  private readonly motion = new RunnerMotion()
  private readonly exit = new ExitRun()
  private readonly journey = new Journey()
  private readonly lights = new RunnerLights()
  private readonly floor = new FloorProjector()
  private readonly runner: PreparedRunner
  /** Gestos de los brazos (saludo, aire): `arms.greet()` saluda. */
  readonly arms: ArmGestures
  private readonly shadow = new GroundShadow()
  private height = 0

  constructor(gltf: GLTF) {
    this.runner = prepareRunner(gltf, this.uniforms)
    this.arms = new ArmGestures(...this.runner.arms, this.runner.head)
    this.jelly.add(this.runner.root)
    this.holder.add(this.jelly)
    this.group.add(...this.lights.list, this.shadow, this.holder)
    this.uniforms.uSunDir.value.set(...sun.position).normalize()
    this.uniforms.uSunCol.value.setScalar(sun.intensity * 0.5)
  }

  tick(camera: Camera, input: RunnerInput, dt: number, stage: StageRead): boolean {
    const { exit, drop } = stage
    const dropY = this.floor.yAt(camera, drop.ground, 0)
    const ceiling = this.floor.yAt(camera, 1, dropY + 3) - dropY + ABOVE
    const step = this.journey.step({ exit, active: drop.active, ceiling, height: this.height }, dt)
    if (step.dropFrom !== null) this.motion.drop(step.dropFrom)
    const ground = step.phase === 'hero' ? stage.ground : drop.ground
    this.group.position.y = step.phase === 'hero' ? this.floor.yAt(camera, ground, 0) : dropY
    // Dentro de la pantalla (móvil en vertical: startX quedaría fuera): entra corriendo.
    const edge = (this.floor.toFloor(camera, 1, ground)?.x ?? Infinity) - SIDE
    this.motion.targetX = Math.max(-edge, Math.min(edge, this.motion.targetX))
    // El cursor solo manda con el personaje en su sitio (hero sin salir, o ya aterrizado).
    const free = (step.phase === 'hero' && exit === 0) || step.phase === 'stop'
    const hit = free && input.pointer ? this.floor.toFloor(camera, input.pointer.x, input.pointer.y) : null
    if (hit) this.motion.targetX = hit.x
    if (input.jumps > 0 && free) this.motion.jump()
    input.jumps = 0
    const pose = this.motion.step(dt)
    this.height = pose.y
    const ran = this.exit.step(exit, dt)
    const out = step.phase === 'hero' && dt > 0 ? ran : STILL
    this.uniforms.uTime.value += dt
    this.uniforms.uWobble.value = pose.wobble
    this.uniforms.uFade.value = out.fade
    this.shadow.fade(out.fade)
    this.group.visible = out.fade > 0
    this.holder.position.set(pose.x, pose.y + step.flyY, out.z)
    this.holder.scale.setScalar(step.size)
    this.holder.rotation.set(0, pose.rotY + (Math.PI - pose.rotY) * out.away, 0)
    this.jelly.scale.set(pose.scaleXZ, pose.scaleY, pose.scaleXZ)
    this.jelly.rotation.set(pose.lean, 0, 0)
    this.runner.run.timeScale = Math.max(pose.timeScale, out.timeScale)
    this.runner.update(dt)
    if (this.runner.head) this.runner.head.rotation.x += pose.head
    this.arms.step(step.phase === 'fly' ? step.flyV : this.motion.velY, dt, step.phase === 'stop' && pose.timeScale < 0.1)
    this.lights.follow(pose.x, out.z, this.uniforms)
    return step.phase !== 'hero'
  }

  dispose(): void {
    this.runner.dispose()
    this.lights.dispose()
    this.shadow.release()
  }
}
