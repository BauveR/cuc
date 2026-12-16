import { Group, type Camera } from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createJellyUniforms } from '@/features/runner/jellyMaterial'
import { GroundShadow } from '@/features/runner/shadow'
import { Spring } from '@/features/runner/spring'
import { WORM } from './worm.config'
import { WormChain, liftShape } from './wormChain'
import { floorHit, tubeMeshes, wormLights, wormMaterials } from './wormParts'
import { readSkeleton } from './wormRig'
import { WormTube } from './wormTube'

const { wobble: W, squash: S, start } = WORM
/** Subpasos de la física (estable con dt grandes). */
const STEP = 1 / 120

/**
 * Lombriz de gominola fuera de React. Antes de caer flota de frente con la
 * forma del modelo; luego cadena de gelatina (WormChain) → tubo liso (WormTube),
 * "boing" amortiguado del cuerpo al caer, y temblor lento en el shader
 * (uWobble) por impactos, en reposo y con el cursor cerca (que la aparta).
 */
export class WormController {
  readonly group = new Group()
  private readonly uniforms = createJellyUniforms()
  private readonly materials = wormMaterials(this.uniforms)
  /** Cuerpo (tubo): su escala hace el boing y su y la flotación. */
  private readonly root = new Group()
  private readonly tube: WormTube
  private readonly chain: WormChain
  private readonly shadow = new GroundShadow()
  private readonly lights = wormLights(this.uniforms)
  private readonly squash = new Spring(S.spring[0], S.spring[1])
  private wobble = 0
  private time = 0
  private started = false

  constructor(gltf: GLTF) {
    const { rest, lengths } = readSkeleton(gltf.scene)
    this.chain = new WormChain(liftShape(rest), lengths)
    this.tube = new WormTube(rest.length, WORM.radius)
    this.root.add(...tubeMeshes(this.tube.geometry, this.materials))
    this.group.add(this.root, this.shadow, ...this.lights)
    this.tube.update(this.chain.points)
  }

  /** Empieza a caer; `settled` (reduced-motion): directamente en reposo. */
  start(settled = false): void {
    if (this.started) return
    this.started = true
    this.root.position.y = 0
    if (settled) for (let i = 0; i < 900; i++) this.chain.step(STEP)
    this.tube.update(this.chain.points)
  }

  /** `pointer`: NDC del cursor sobre el lienzo (o null). */
  tick(camera: Camera, pointer: { x: number; y: number } | null, dt: number): void {
    this.time += dt
    this.uniforms.uTime.value += dt * W.speed
    // Antes de caer: de frente con su forma, flotando.
    if (!this.started) {
      this.root.position.y = Math.sin(this.time * start.bobRate) * start.bob
      this.uniforms.uWobble.value = W.rest
      return
    }
    let impact = 0
    for (let t = 0; t < dt - 1e-6; t += STEP) impact = Math.max(impact, this.chain.step(Math.min(STEP, dt - t)))
    this.wobble = Math.min(W.max, this.wobble * Math.exp(-W.decay * dt) + impact * W.impact * dt * 60)
    this.squash.v -= impact * S.kick
    if (pointer && dt > 0) this.poke(camera, pointer, dt)
    this.uniforms.uWobble.value = W.rest + this.wobble
    // "Boing" lento al caer: aplasta y estira conservando volumen (pivota en el suelo).
    const sy = 1 + Math.max(-S.max, Math.min(S.max, this.squash.step(0, dt)))
    this.root.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy))
    this.tube.update(this.chain.points)
  }

  /** El cursor cerca: tiembla más y la aparta un poco. */
  private poke(camera: Camera, pointer: { x: number; y: number }, dt: number): void {
    const hit = floorHit(camera, pointer)
    if (!hit) return
    this.chain.points.forEach((p, i) => {
      const dx = p.x - hit.x
      const dz = p.z - hit.z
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
    this.tube.geometry.dispose()
  }
}
