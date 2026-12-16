import { Group, type Camera } from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createJellyUniforms } from '@/features/runner/jellyMaterial'
import { Spring } from '@/features/runner/spring'
import { BowlWorld } from './bowlWorld'
import { HeartsView } from './heartsView'
import type { WormInput } from './useWormInput'
import { WORM, WORM_SHAPE } from './worm.config'
import { WormChain } from './wormChain'
import { floorHit, tubeMeshes, wormMaterials, wormScenery } from './wormParts'
import { WormPointer } from './wormPointer'
import { liftShape } from './wormShape'
import { WormTube } from './wormTube'

const { wobble: W, squash: S, start } = WORM
/** Borde derecho del lienzo cerca del suelo (NDC): límite lateral de la cadena. */
const EDGE = { x: 1, y: -0.6 }

/**
 * El bowl de "Cómo trabajamos" fuera de React: la lombriz (flota de frente
 * con la forma del modelo hasta su paso; luego cadena → tubo liso) y los
 * corazones (HeartsView), que caen uno por paso leído (BowlWorld). Boing y
 * temblor lento en el shader; el cursor (WormPointer) coge, arrastra, suelta
 * o aparta la lombriz.
 */
export class WormController {
  readonly group = new Group()
  private readonly uniforms = createJellyUniforms()
  private readonly materials = wormMaterials(this.uniforms)
  /** Cuerpo (tubo): su escala hace el boing y su y la flotación. */
  private readonly root = new Group()
  private readonly tube: WormTube
  private readonly world: BowlWorld
  private readonly hearts: HeartsView
  /** Bowl de cristal, sombra y luces de color. */
  private readonly scenery = wormScenery(this.uniforms)
  private readonly squash = new Spring(S.spring[0], S.spring[1])
  private readonly pointer: WormPointer
  private wobble = 0
  private time = 0

  constructor(heart: GLTF) {
    const rest = WORM_SHAPE.rest.map(([x, y, z]) => ({ x, y, z }))
    const chain = new WormChain(liftShape(rest), WORM_SHAPE.lengths)
    this.world = new BowlWorld(chain)
    this.pointer = new WormPointer(this.world)
    this.tube = new WormTube(rest.length, WORM.radius)
    this.hearts = new HeartsView(heart, this.world.hearts, this.uniforms)
    this.root.add(...tubeMeshes(this.tube.geometry, this.materials))
    this.group.add(this.root, this.hearts.group, ...this.scenery.objects)
    this.tube.update(chain.points)
  }

  /** Cuántas formas deben haber caído (1 = la lombriz; 5 = todas). `settled`: ya en reposo (reduced-motion). */
  drop(count: number, settled = false): void {
    if (settled) this.world.settleAll()
    else this.world.want = Math.max(this.world.want, count)
    if (settled) this.render(0)
  }

  /** Mano sobre la lombriz / agarrándola (para el cursor del documento). */
  get cursor(): 'grab' | 'grabbing' | null {
    return this.pointer.dragging ? 'grabbing' : this.pointer.hovering ? 'grab' : null
  }

  tick(camera: Camera, input: WormInput, dt: number): void {
    this.time += dt
    this.uniforms.uTime.value += dt * W.speed
    // No sale por los lados: borde visible del lienzo a la altura del suelo.
    this.world.xLimit = (floorHit(camera, EDGE)?.x ?? Infinity) - WORM.radius * 2
    const extra = dt > 0 ? this.pointer.update(camera, input, dt) : 0
    if (this.pointer.dragging) this.world.start() // cogerla mientras flota también la suelta
    const impact = this.world.step(dt, (k) => this.pointer.pin(k))
    this.wobble = Math.min(W.max, this.wobble * Math.exp(-W.decay * dt) + impact * W.impact * dt * 60 + extra)
    this.squash.v -= impact * S.kick
    this.render(dt)
  }

  private render(dt: number): void {
    // Antes de caer: de frente con su forma, flotando.
    this.root.position.y = this.world.started ? 0 : Math.sin(this.time * start.bobRate) * start.bob
    this.uniforms.uWobble.value = W.rest + this.wobble
    // "Boing" lento al caer: aplasta y estira conservando volumen (pivota en el suelo).
    const sy = 1 + Math.max(-S.max, Math.min(S.max, this.squash.step(0, dt)))
    this.root.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy))
    this.tube.update(this.world.chain.points)
    this.hearts.update(dt)
  }

  dispose(): void {
    this.materials.forEach((m) => m.dispose())
    this.hearts.dispose()
    this.scenery.dispose()
    this.tube.geometry.dispose()
  }
}
