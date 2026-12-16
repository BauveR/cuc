import { Quaternion, Vector3, type Bone } from 'three'
import { aim, childBone, posed, type PosedBone } from './bonePose'
import { GESTURES } from './gestures.config'

const { upperR, foreR, upperL, foreL, tilt, nod, rate } = GESTURES.think
type Dir = readonly [number, number, number]

const ease = (t: number) => t * t * (3 - 2 * t)

/** Brazo y antebrazo apuntados a dos direcciones del cuerpo. */
const armPose = (bone: Bone | undefined, upper: Dir, fore: Dir): [PosedBone, Quaternion][] => {
  const up = posed(bone)
  const lo = posed(childBone(bone))
  if (!up) return []
  const qUp = aim(up.rest, upper)
  return lo ? [[up, qUp], [lo, aim(lo.rest, fore, qUp)]] : [[up, qUp]]
}

/**
 * Pose pensativa (al aterrizar en Servicios, quieto): mano derecha en la
 * barbilla con el codo delante del pecho, brazo izquierdo cruzado bajo el
 * codo y la cabeza algo ladeada. Las orientaciones se calculan una vez
 * (aim) y se mezclan con un peso que entra y sale suave; sin animación
 * (dt = 0) cambia al instante.
 */
export class Think {
  private readonly poses: [PosedBone, Quaternion][]
  private weight = 0

  constructor(left: Bone | undefined, right: Bone | undefined, head: Bone | undefined) {
    const h = posed(head)
    const qHead = h?.rest.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), tilt))
    qHead?.multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), nod))
    this.poses = [...armPose(right, upperR, foreR), ...armPose(left, upperL, foreL)]
    if (h && qHead) this.poses.push([h, qHead])
  }

  /** `on`: quieto en su sitio. Devuelve el peso aplicado (0…1). */
  step(on: boolean, dt: number): number {
    const goal = on ? 1 : 0
    this.weight = dt === 0 ? goal : this.weight + Math.sign(goal - this.weight) * Math.min(Math.abs(goal - this.weight), dt * rate)
    const w = ease(this.weight)
    for (const [bone, q] of this.poses) bone.blendTo(w, q)
    return w
  }
}
