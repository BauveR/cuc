import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Vector3 } from 'three'
import type { Point } from './wormChain'

/** Anillos a lo largo y vértices por anillo (2.9k vértices: se rehace cada frame sin coste). */
const SEG = 120
const RAD = 24
const P = new Vector3()
const n = new Vector3()

/**
 * Cuerpo tubular liso que sigue la cadena: curva Catmull-Rom (centrípeta)
 * por los puntos, radio constante y puntas redondeadas (semiesferas). Normales
 * analíticas (sin costuras). Pulido: sin anillos ni bultos de articulación.
 */
export class WormTube {
  readonly geometry = new BufferGeometry()
  private readonly points: Vector3[]
  private readonly curve: CatmullRomCurve3
  private readonly pos: BufferAttribute
  private readonly nor: BufferAttribute

  constructor(
    count: number,
    private readonly radius: number,
  ) {
    this.points = Array.from({ length: count }, (_, i) => new Vector3(i * 0.01, 0, 0))
    this.curve = new CatmullRomCurve3(this.points, false, 'centripetal')
    const verts = (SEG + 1) * (RAD + 1)
    this.pos = new BufferAttribute(new Float32Array(verts * 3), 3)
    this.nor = new BufferAttribute(new Float32Array(verts * 3), 3)
    const index: number[] = []
    for (let i = 0; i < SEG; i++) {
      for (let j = 0; j < RAD; j++) {
        const a = i * (RAD + 1) + j
        const b = a + RAD + 1
        index.push(a, a + 1, b, b, a + 1, b + 1) // antihorario visto desde fuera: cara delantera hacia fuera
      }
    }
    this.geometry.setIndex(index)
    this.geometry.setAttribute('position', this.pos)
    this.geometry.setAttribute('normal', this.nor)
    this.geometry.setAttribute('aThick', new BufferAttribute(new Float32Array(verts).fill(0.55), 1))
  }

  /** Radio a la distancia `s` (de `len`) y su pendiente: semiesferas en las puntas. */
  private profile(s: number, len: number): [number, number] {
    const cap = Math.min(this.radius, len / 2)
    const edge = Math.min(s, len - s)
    if (edge >= cap) return [this.radius, 0]
    const x = 1 - edge / cap
    const root = Math.sqrt(Math.max(1 - x * x, 0.0025))
    const slope = (this.radius * x) / (cap * root)
    return [this.radius * root, s < len / 2 ? slope : -slope]
  }

  update(chain: readonly Point[]): void {
    this.points.forEach((v, i) => {
      const p = chain[i]
      if (p) v.set(p.x, p.y, p.z)
    })
    this.curve.updateArcLengths()
    const len = this.curve.getLength()
    const { tangents, normals, binormals } = this.curve.computeFrenetFrames(SEG, false)
    for (let i = 0; i <= SEG; i++) {
      this.curve.getPointAt(i / SEG, P)
      const [r, slope] = this.profile((i / SEG) * len, len)
      const T = tangents[i] as Vector3
      const N = normals[i] as Vector3
      const B = binormals[i] as Vector3
      for (let j = 0; j <= RAD; j++) {
        const a = (j / RAD) * Math.PI * 2
        n.copy(N).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a))
        const k = i * (RAD + 1) + j
        this.pos.setXYZ(k, P.x + n.x * r, P.y + n.y * r, P.z + n.z * r)
        n.addScaledVector(T, -slope).normalize() // en las puntas la normal mira hacia fuera
        this.nor.setXYZ(k, n.x, n.y, n.z)
      }
    }
    this.pos.needsUpdate = true
    this.nor.needsUpdate = true
  }
}
