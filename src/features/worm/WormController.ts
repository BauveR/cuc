import { BackSide, FrontSide, Group, Plane, Raycaster, Vector2, Vector3 } from 'three'
import type { Camera, Object3D } from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { createJellyMaterial, createJellyUniforms } from '@/features/runner/jellyMaterial'
import { GroundShadow } from '@/features/runner/shadow'
import { WORM, WORM_LOOK } from './worm.config'
import { WormChain, startShape } from './wormChain'
import { jellify, wormLights } from './wormParts'
import { WormRig } from './wormRig'

const { wobble: W } = WORM
const FLOOR = new Plane(new Vector3(0, 1, 0), 0)
/** Subpasos de la física (estable con dt grandes). */
const STEP = 1 / 120

/**
 * Lombriz de gominola fuera de React: cadena de gelatina (WormChain) →
 * huesos (WormRig), temblor en el shader (uWobble) por impactos, en reposo
 * y con el cursor cerca (que además la empuja un poco).
 */
export class WormController {
  readonly group = new Group()
  private readonly uniforms = createJellyUniforms()
  private readonly materials = [
    createJellyMaterial(this.uniforms, FrontSide, 1, WORM_LOOK),
    createJellyMaterial(this.uniforms, BackSide, WORM_LOOK.back, WORM_LOOK),
  ] as const
  private readonly root: Object3D
  private readonly rig: WormRig
  private readonly chain: WormChain
  private readonly shadow = new GroundShadow()
  private readonly lights = wormLights(this.uniforms)
  private readonly caster = new Raycaster()
  private readonly hit = new Vector3()
  private readonly ndc = new Vector2()
  private wobble = 0
  private started = false

  constructor(gltf: GLTF) {
    this.root = cloneSkinned(gltf.scene)
    jellify(this.root, this.materials)
    this.rig = new WormRig(this.root)
    this.chain = new WormChain(startShape(this.rig.lengths), this.rig.lengths)
    this.root.visible = false
    this.group.add(this.root, this.shadow, ...this.lights)
    this.rig.pose(this.chain.points)
  }

  /** Empieza a caer; `settled` (reduced-motion): directamente en reposo. */
  start(settled = false): void {
    if (this.started) return
    this.started = true
    if (settled) for (let i = 0; i < 600; i++) this.chain.step(STEP)
    this.root.visible = true
    this.rig.pose(this.chain.points)
  }

  /** `pointer`: NDC del cursor sobre el lienzo (o null). */
  tick(camera: Camera, pointer: { x: number; y: number } | null, dt: number): void {
    if (!this.started) return
    let impact = 0
    for (let t = 0; t < dt - 1e-6; t += STEP) impact = Math.max(impact, this.chain.step(Math.min(STEP, dt - t)))
    this.wobble = Math.min(W.max, this.wobble * Math.exp(-W.decay * dt) + impact * W.impact * dt * 60)
    if (pointer && dt > 0) this.poke(camera, pointer, dt)
    this.uniforms.uTime.value += dt
    this.uniforms.uWobble.value = W.rest + this.wobble
    this.rig.pose(this.chain.points)
  }

  /** El cursor cerca: tiembla más y la aparta un poco. */
  private poke(camera: Camera, pointer: { x: number; y: number }, dt: number): void {
    this.caster.setFromCamera(this.ndc.set(pointer.x, pointer.y), camera)
    if (!this.caster.ray.intersectPlane(FLOOR, this.hit)) return
    this.chain.points.forEach((p, i) => {
      const dx = p.x - this.hit.x
      const dz = p.z - this.hit.z
      const d = Math.hypot(dx, dz)
      if (d >= W.near || d === 0) return
      const f = 1 - d / W.near
      this.wobble = Math.min(W.max, this.wobble + W.poke * f * dt * 60)
      this.chain.push(i, (dx / d) * f * 0.6, (dz / d) * f * 0.6, dt)
    })
  }

  dispose(): void {
    this.materials.forEach((m) => m.dispose())
    this.lights.forEach((l) => l.dispose())
    this.shadow.release()
  }
}
