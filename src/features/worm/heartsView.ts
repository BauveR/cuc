import { BackSide, BufferAttribute, Euler, FrontSide, Group, Mesh, Quaternion, Vector3 } from 'three'
import type { BufferGeometry, Material } from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createJellyMaterial, type JellyUniforms } from '@/features/runner/jellyMaterial'
import { Spring } from '@/features/runner/spring'
import { HEARTS } from './hearts.config'
import type { HeartBody } from './heartBody'

const { scale, tumble, settle, rest, squash: S } = HEARTS
const turn = new Quaternion()

interface Heart {
  readonly body: HeartBody
  readonly pivot: Group
  readonly spin: Vector3
  readonly rest: Quaternion
  readonly squash: Spring
}

/**
 * La malla del corazón (ya suavizada, simplificada y centrada por
 * scripts/bake-heart.ts) con el grosor que usa el shader de gominola.
 */
const heartGeometry = (gltf: GLTF): BufferGeometry | null => {
  let found: Mesh | null = null
  gltf.scene.traverse((o) => {
    if (!found && (o as Mesh).isMesh) found = o as Mesh
  })
  if (!found) return null
  const geo = (found as Mesh).geometry.clone()
  geo.setAttribute('aThick', new BufferAttribute(new Float32Array(geo.getAttribute('position').count).fill(0.5), 1))
  return geo
}

/**
 * Los corazones que se ven: siguen a su cuerpo (HeartBody), giran mientras
 * caen y, al tocar el bowl, se colocan de cara (inclinados hacia atrás, cada
 * uno con su giro) con un boing amortiguado. Ocultos hasta que caen.
 */
export class HeartsView {
  readonly group = new Group()
  private readonly hearts: Heart[]
  private readonly materials: Material[] = []
  private readonly geometry: BufferGeometry | null

  constructor(gltf: GLTF, bodies: readonly HeartBody[], uniforms: JellyUniforms) {
    this.geometry = heartGeometry(gltf)
    const geometry = this.geometry
    this.hearts = bodies.map((body, i) => {
      const look = HEARTS.looks[i % HEARTS.looks.length] ?? HEARTS.looks[0]
      const mats = [createJellyMaterial(uniforms, FrontSide, 1, look), createJellyMaterial(uniforms, BackSide, look.back, look)] as const
      this.materials.push(...mats)
      const pivot = new Group()
      if (geometry) {
        const front = Object.assign(new Mesh(geometry, mats[0]), { renderOrder: 2, castShadow: true })
        pivot.add(front, Object.assign(new Mesh(geometry, mats[1]), { renderOrder: 1 }))
      }
      pivot.visible = false
      this.group.add(pivot)
      const roll = (i % 2 ? 1 : -1) * rest.roll * (0.5 + (i % 3) / 4)
      return {
        body,
        pivot,
        spin: new Vector3(Math.sin(i * 1.7), Math.cos(i * 2.3), Math.sin(i * 0.9)).normalize(),
        rest: new Quaternion().setFromEuler(new Euler(rest.tilt, roll * 0.6, roll)),
        squash: new Spring(S.spring[0], S.spring[1]),
      }
    })
  }

  update(dt: number): void {
    for (const h of this.hearts) {
      const { body, pivot } = h
      pivot.visible = body.dropped
      if (!body.dropped) continue
      pivot.position.set(body.p.x, body.p.y, body.p.z)
      if (body.landed) pivot.quaternion.slerp(h.rest, dt === 0 ? 1 : 1 - Math.exp(-settle * dt))
      else pivot.quaternion.premultiply(turn.setFromAxisAngle(h.spin, tumble * dt))
      h.squash.v -= body.impact * S.kick
      body.impact = 0
      const sy = 1 + Math.max(-S.max, Math.min(S.max, h.squash.step(0, dt)))
      pivot.scale.set(scale / Math.sqrt(sy), scale * sy, scale / Math.sqrt(sy))
    }
  }

  dispose(): void {
    this.materials.forEach((m) => m.dispose())
    this.geometry?.dispose()
  }
}
