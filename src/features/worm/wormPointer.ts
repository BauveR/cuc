import { Plane, Raycaster, Vector2, Vector3, type Camera } from 'three'
import type { BowlWorld } from './bowlWorld'
import { HEARTS } from './hearts.config'
import { nearestTarget, type Held } from './pointerTargets'
import { WORM } from './worm.config'
import type { WormInput } from './useWormInput'

const { wobble: W, radius, drag } = WORM
const FLOOR = new Plane(new Vector3(0, 1, 0), 0)
const caster = new Raycaster()
const ndc = new Vector2()
const at = new Vector3()

/**
 * Cursor y gominolas (lombriz y corazones): encima → mano; pulsado → coge lo
 * que hay debajo y lo lleva (elástico) por un plano de frente; al soltar cae
 * con su impulso, limitado. `pin(k)` interpola el agarre en cada subpaso.
 * Cerca sin cogerlas → tiemblan y se apartan.
 */
export class WormPointer {
  /** El cursor está sobre alguna (último frame). */
  hovering = false
  private held: Held | null = null
  private readonly plane = new Plane(new Vector3(0, 0, 1), 0)
  private readonly from = new Vector3()
  private readonly to = new Vector3()

  constructor(private readonly world: BowlWorld) {}

  get dragging(): boolean { return this.held !== null } // prettier-ignore

  /** Devuelve el temblor extra de la lombriz este frame. */
  update(camera: Camera, input: WormInput, dt: number): number {
    if (!input.pointer) {
      input.hovering = this.hovering = false
      if (!input.pressed) this.release()
      return 0
    }
    caster.setFromCamera(ndc.set(input.pointer.x, input.pointer.y), camera)
    if (this.held) {
      if (!input.pressed) return this.release(), 0
      this.from.copy(this.to)
      // Elástico: el agarre persigue al cursor (no salta con él).
      if (caster.ray.intersectPlane(this.plane, at)) this.to.lerp(at.setY(Math.max(at.y, radius)), Math.min(1, dt * drag.follow))
      this.held.touch()
      return W.poke * dt * 60
    }
    const near = nearestTarget(caster.ray, this.world)
    input.hovering = this.hovering = near !== null
    if (input.pressed && near) return this.grab(near), W.poke * 4
    return this.poke(dt)
  }

  /** Subpaso `k` (0…1) del frame: lo cogido va del agarre anterior al actual. */
  pin(k: number): void {
    if (!this.held) return
    const p = new Vector3().lerpVectors(this.from, this.to, k)
    this.held.pin({ x: p.x, y: p.y, z: p.z })
  }

  private grab(held: Held): void {
    this.held = held
    this.plane.constant = -held.at.z
    this.from.set(held.at.x, held.at.y, held.at.z)
    this.to.copy(this.from)
  }

  private release(): void {
    this.held?.pin(null)
    this.held = null
  }

  /** Cerca sin cogerlas: las aparta un poco (en el suelo); devuelve el temblor extra de la lombriz. */
  private poke(dt: number): number {
    if (!caster.ray.intersectPlane(FLOOR, at)) return 0
    const near = (x: number, z: number, cb: (f: number, ux: number, uz: number) => void) => {
      const d = Math.hypot(x - at.x, z - at.z)
      if (d < W.near && d > 0) cb(1 - d / W.near, (x - at.x) / d, (z - at.z) / d)
    }
    let extra = 0
    this.world.chain.points.forEach((p, i) =>
      near(p.x, p.z, (f, ux, uz) => {
        extra = Math.max(extra, W.poke * f * dt * 60)
        this.world.chain.push(i, ux * f * 0.6, uz * f * 0.6, dt)
      }),
    )
    for (const h of this.world.hearts.filter((b) => b.dropped)) {
      near(h.p.x, h.p.z, (f, ux, uz) => {
        h.jiggle += HEARTS.wobble.touch * f * dt * 60
        h.push(ux * f * 0.4, uz * f * 0.4, dt)
      })
    }
    return extra
  }
}
