import { BackSide, Euler, FrontSide, Group, Mesh, Quaternion, Vector3 } from 'three'
import type { BufferGeometry, Material } from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createJellyMaterial, createJellyUniforms, type JellyUniforms } from '@/features/runner/jellyMaterial'
import { Spring } from '@/features/runner/spring'
import { HEARTS } from './hearts.config'
import { WORM } from './worm.config'
import type { HeartBody } from './heartBody'
import { heartGeometry } from './heartGeometry'

const { scale, puff, tumble, settle, rest, squash: S, wobble: W } = HEARTS
const { start } = WORM
const turn = new Quaternion()

interface Heart {
  readonly body: HeartBody
  readonly pivot: Group
  readonly spin: Vector3
  readonly rest: Quaternion
  readonly squash: Spring
  /** Uniforms propios (su temblor); las luces y el sol, compartidos con la lombriz. */
  readonly uniforms: JellyUniforms
  wobble: number
}

/**
 * Los corazones que se ven: siguen a su cuerpo (HeartBody), giran mientras
 * caen y, al tocar el bowl, se colocan de cara (inclinados hacia atrás, cada
 * uno con su giro) con un boing amortiguado. Gelatina: translúcidos y con su
 * propio temblor (impactos, cursor). Ocultos hasta que caen.
 */
export class HeartsView {
  readonly group = new Group()
  private readonly hearts: Heart[]
  private readonly materials: Material[] = []
  private readonly geometry: BufferGeometry | null
  private time = 0

  constructor(
    gltf: GLTF,
    bodies: readonly HeartBody[],
    private readonly shared: JellyUniforms,
  ) {
    this.geometry = heartGeometry(gltf, HEARTS.thick)
    this.hearts = bodies.map((body, i) => this.make(body, i))
  }

  private make(body: HeartBody, i: number): Heart {
    const { uLP, uLC, uSunDir, uSunCol } = this.shared
    const uniforms = { ...createJellyUniforms(), uLP, uLC, uSunDir, uSunCol }
    const look = HEARTS.looks[i % HEARTS.looks.length] ?? HEARTS.looks[0]
    const mats = [createJellyMaterial(uniforms, FrontSide, 1, look), createJellyMaterial(uniforms, BackSide, look.back, look)] as const
    this.materials.push(...mats)
    const pivot = new Group()
    if (this.geometry) {
      pivot.add(
        Object.assign(new Mesh(this.geometry, mats[0]), { renderOrder: 2, castShadow: true }),
        Object.assign(new Mesh(this.geometry, mats[1]), { renderOrder: 1 }),
      )
    }
    pivot.visible = false
    this.group.add(pivot)
    const roll = (i % 2 ? 1 : -1) * rest.roll * (0.5 + (i % 3) / 4)
    const spin = new Vector3(Math.sin(i * 1.7), Math.cos(i * 2.3), Math.sin(i * 0.9)).normalize()
    const restQ = new Quaternion().setFromEuler(new Euler(rest.tilt, roll * 0.6, roll))
    return { body, pivot, spin, rest: restQ, squash: new Spring(S.spring[0], S.spring[1]), uniforms, wobble: 0 }
  }

  update(dt: number): void {
    this.time += dt
    for (const h of this.hearts) {
      const { body, pivot } = h
      pivot.visible = body.dropped || body.presented
      if (!pivot.visible) continue
      // Esperando su paso: de frente, flotando como la lombriz antes de caer.
      const bob = body.presented ? Math.sin(this.time * start.bobRate + h.spin.x) * start.bob : 0
      pivot.position.set(body.p.x, body.p.y + bob, body.p.z)
      if (body.landed) pivot.quaternion.slerp(h.rest, dt === 0 ? 1 : 1 - Math.exp(-settle * dt))
      else pivot.quaternion.premultiply(turn.setFromAxisAngle(h.spin, tumble * dt))
      h.squash.v -= body.impact * S.kick
      h.wobble = Math.min(W.max, h.wobble * Math.exp(-W.decay * dt) + body.impact * W.impact * dt * 60 + body.jiggle)
      Object.assign(body, { impact: 0, jiggle: 0 })
      h.uniforms.uTime.value = this.shared.uTime.value
      h.uniforms.uWobble.value = W.rest + h.wobble
      const sy = 1 + Math.max(-S.max, Math.min(S.max, h.squash.step(0, dt)))
      pivot.scale.set(scale / Math.sqrt(sy), scale * sy, (scale * puff) / Math.sqrt(sy))
    }
  }

  dispose(): void {
    this.materials.forEach((m) => m.dispose())
    this.geometry?.dispose()
  }
}
