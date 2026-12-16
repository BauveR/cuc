import { Group, type Camera } from 'three'
import { createJellyUniforms } from '@/features/runner/jellyMaterial'
import { GroundShadow } from '@/features/runner/shadow'
import { Spring } from '@/features/runner/spring'
import { WORM, WORM_SHAPE } from './worm.config'
import { WormChain } from './wormChain'
import { liftShape } from './wormShape'
import { floorHit, tubeMeshes, wormLights, wormMaterials } from './wormParts'
import type { WormInput } from './useWormInput'
import { WormPointer } from './wormPointer'
import { WormTube } from './wormTube'

const { wobble: W, squash: S, start } = WORM
/** Subpasos de la física (estable con dt grandes). */
const STEP = 1 / 120
/** Borde derecho del lienzo cerca del suelo (NDC): límite lateral de la cadena. */
const EDGE = { x: 1, y: -0.6 }

/**
 * Lombriz de gominola fuera de React. Antes de caer flota de frente con la
 * forma del modelo; luego cadena de gelatina (WormChain) → tubo liso (WormTube),
 * "boing" amortiguado del cuerpo al caer, temblor lento en el shader
 * (uWobble) y el cursor (WormPointer): cogerla, arrastrarla, soltarla o
 * apartarla al pasar cerca.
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
  private readonly pointer: WormPointer
  private wobble = 0
  private time = 0
  private started = false

  constructor() {
    const rest = WORM_SHAPE.rest.map(([x, y, z]) => ({ x, y, z }))
    this.chain = new WormChain(liftShape(rest), WORM_SHAPE.lengths)
    this.pointer = new WormPointer(this.chain)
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

  /** Mano sobre la lombriz / agarrándola (para el cursor del documento). */
  get cursor(): 'grab' | 'grabbing' | null {
    return this.pointer.dragging ? 'grabbing' : this.pointer.hovering ? 'grab' : null
  }

  tick(camera: Camera, input: WormInput, dt: number): void {
    this.time += dt
    this.uniforms.uTime.value += dt * W.speed
    // No sale por los lados: borde visible del lienzo a la altura del suelo.
    this.chain.xLimit = (floorHit(camera, EDGE)?.x ?? Infinity) - WORM.radius * 2
    const extra = dt > 0 ? this.pointer.update(camera, input, dt) : 0
    if (this.pointer.dragging) this.start() // cogerla mientras flota también la suelta
    // Antes de caer: de frente con su forma, flotando.
    if (!this.started) {
      this.root.position.y = Math.sin(this.time * start.bobRate) * start.bob
      this.uniforms.uWobble.value = W.rest
      return
    }
    let impact = 0
    for (let t = 0; t < dt - 1e-6; t += STEP) {
      const h = Math.min(STEP, dt - t)
      this.pointer.pin((t + h) / dt)
      impact = Math.max(impact, this.chain.step(h))
    }
    this.wobble = Math.min(W.max, this.wobble * Math.exp(-W.decay * dt) + impact * W.impact * dt * 60 + extra)
    this.squash.v -= impact * S.kick
    this.uniforms.uWobble.value = W.rest + this.wobble
    // "Boing" lento al caer: aplasta y estira conservando volumen (pivota en el suelo).
    const sy = 1 + Math.max(-S.max, Math.min(S.max, this.squash.step(0, dt)))
    this.root.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy))
    this.tube.update(this.chain.points)
  }

  dispose(): void {
    this.materials.forEach((m) => m.dispose())
    this.lights.forEach((l) => l.dispose())
    this.shadow.release()
    this.tube.geometry.dispose()
  }
}
