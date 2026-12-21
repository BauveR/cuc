import { BufferAttribute, Line3, MathUtils, Vector3, type Bone, type Mesh } from 'three'

type Segment = readonly [Vector3, Vector3]

const worldPos = (o: Bone): Vector3 => o.getWorldPosition(new Vector3())
const isBone = (o: unknown): o is Bone => Boolean((o as Bone | null)?.isBone)

/** Segmentos del esqueleto (hueso → hijo; las puntas se prolongan un 80 %). */
export const boneSegments = (bones: readonly Bone[]): Segment[] => {
  const segs: Segment[] = []
  for (const b of bones) {
    if (/root/i.test(b.name)) continue
    const kids = b.children.filter(isBone)
    if (kids.length > 0) kids.forEach((c) => segs.push([worldPos(b), worldPos(c)]))
    else if (isBone(b.parent)) {
      const tip = worldPos(b)
      segs.push([tip, tip.clone().add(tip.clone().sub(worldPos(b.parent)).multiplyScalar(0.8))])
    }
  }
  return segs
}

/**
 * Grosor aproximado por vértice (atributo aThick, 0 = fino … 1 = grueso):
 * distancia al hueso más cercano. Brazos y piernas finos (la luz los
 * atraviesa); tronco y cabeza gruesos. Se calcula una vez al cargar.
 */
export const addThickness = (mesh: Mesh, bones: readonly Bone[]): void => {
  const geo = mesh.geometry
  if (geo.getAttribute('aThick')) return
  const segs = boneSegments(bones)
  const pos = geo.getAttribute('position')
  const out = new Float32Array(pos.count)
  const seg = new Line3()
  const p = new Vector3()
  const closest = new Vector3()
  mesh.updateMatrixWorld(true)
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld)
    let d = Infinity
    for (const [a, b] of segs) d = Math.min(d, seg.set(a, b).closestPointToPoint(p, true, closest).distanceTo(p))
    out[i] = segs.length > 0 ? MathUtils.smoothstep(d, 0.035, 0.13) : 0.5
  }
  geo.setAttribute('aThick', new BufferAttribute(out, 1))
}
