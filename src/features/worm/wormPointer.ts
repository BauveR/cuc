import { Plane, Raycaster, Vector2, Vector3, type Camera } from 'three'
import { WORM } from './worm.config'
import type { Point, WormChain } from './wormChain'
import type { WormInput } from './useWormInput'

const { wobble: W, radius, drag } = WORM
/** Distancia del rayo a un punto para cogerla (holgura sobre el radio). */
const GRAB = radius * 2.2
const FLOOR = new Plane(new Vector3(0, 1, 0), 0)
const caster = new Raycaster()
const ndc = new Vector2()
const at = new Vector3()

/**
 * Cursor y lombriz: encima → mano; pulsado → la coge por ese punto y la lleva
 * (elástica) por un plano de frente; al soltar cae con su impulso, limitado.
 * `pin(k)` interpola el agarre en cada subpaso. Cerca → se aparta.
 */
export class WormPointer {
  private index = -1
  private readonly plane = new Plane(new Vector3(0, 0, 1), 0)
  private readonly from = new Vector3()
  private readonly to = new Vector3()

  constructor(private readonly chain: WormChain) {}

  /** El cursor está sobre ella (último frame). */
  hovering = false

  get dragging(): boolean { return this.index >= 0 } // prettier-ignore

  /** Devuelve el temblor extra de este frame. */
  update(camera: Camera, input: WormInput, dt: number): number {
    if (!input.pointer) {
      input.hovering = this.hovering = false
      if (!input.pressed) this.release()
      return 0
    }
    caster.setFromCamera(ndc.set(input.pointer.x, input.pointer.y), camera)
    if (this.dragging) {
      if (!input.pressed) return this.release(), 0
      this.from.copy(this.to)
      // Elástico: el agarre persigue al cursor (no salta con él).
      if (caster.ray.intersectPlane(this.plane, at)) this.to.lerp(at.setY(Math.max(at.y, radius)), Math.min(1, dt * drag.follow))
      return W.poke * dt * 60
    }
    const near = this.nearest()
    input.hovering = this.hovering = near.d < GRAB
    if (input.pressed && input.hovering) return this.grab(near.i), W.poke * 4
    return this.poke(dt)
  }

  /** Subpaso `k` (0…1) del frame: el punto cogido va del agarre anterior al actual. */
  pin(k: number): void {
    if (!this.dragging) return
    const p = new Vector3().lerpVectors(this.from, this.to, k)
    this.chain.pin(this.index, { x: p.x, y: p.y, z: p.z })
  }

  private nearest(): { i: number; d: number } {
    return this.chain.points.reduce(
      (best, p, i) => {
        const d = caster.ray.distanceToPoint(at.set(p.x, p.y, p.z))
        return d < best.d ? { i, d } : best
      },
      { i: -1, d: Infinity },
    )
  }

  private grab(i: number): void {
    const p = this.chain.points[i] as Point
    this.index = i
    this.plane.constant = -p.z
    this.from.set(p.x, p.y, p.z)
    this.to.copy(this.from)
  }

  private release(): void {
    if (!this.dragging) return
    this.index = -1
    this.chain.pin(0, null)
    this.chain.clampSpeed(drag.throw)
  }

  /** Cerca sin cogerla: la aparta un poco (en el suelo) y devuelve el temblor extra. */
  private poke(dt: number): number {
    if (!caster.ray.intersectPlane(FLOOR, at)) return 0
    let extra = 0
    this.chain.points.forEach((p, i) => {
      const dx = p.x - at.x
      const dz = p.z - at.z
      const d = Math.hypot(dx, dz)
      if (d >= W.near || d === 0) return
      const f = 1 - d / W.near
      extra = Math.max(extra, W.poke * f * dt * 60)
      this.chain.push(i, (dx / d) * f * 0.6, (dz / d) * f * 0.6, dt)
    })
    return extra
  }
}
