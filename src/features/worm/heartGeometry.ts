import { BufferAttribute, Vector3, type BufferGeometry, type Mesh } from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Pasadas de suavizado Laplaciano: medido sobre corazon.glb, el ángulo medio
 * entre normales vecinas baja de 16.8° a ~3° (Taubin no lo reducía). Encoge
 * ~4 %: se devuelve a su tamaño al final.
 */
const PASSES = 40
const LAMBDA = 0.6

/** Vecinos de cada vértice según los triángulos. */
const neighbours = (index: ArrayLike<number>, count: number): number[][] => {
  const sets = Array.from({ length: count }, () => new Set<number>())
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t] ?? 0, index[t + 1] ?? 0, index[t + 2] ?? 0]
    sets[a]?.add(b).add(c)
    sets[b]?.add(a).add(c)
    sets[c]?.add(a).add(b)
  }
  return sets.map((s) => [...s])
}

const relax = (pos: Float32Array, near: number[][], k: number): void => {
  const next = pos.slice()
  near.forEach((list, i) => {
    if (list.length === 0) return
    for (let axis = 0; axis < 3; axis++) {
      let sum = 0
      for (const j of list) sum += pos[j * 3 + axis] ?? 0
      const p = pos[i * 3 + axis] ?? 0
      next[i * 3 + axis] = p + k * (sum / list.length - p)
    }
  })
  pos.set(next)
}

/**
 * La superficie del corazón original (media-src/hearts/corazon.glb) es muy
 * rugosa (dientes de sierra con el shader de gominola). Se une por posición,
 * se suaviza, se devuelve a su tamaño y se recalculan las normales; queda una
 * malla simple (sin esqueleto: no se anima), centrada. La usa
 * scripts/bake-heart.ts al generar public/models/corazon.glb.
 */
export const smoothHeart = (source: BufferGeometry): BufferGeometry => {
  const plain = source.clone()
  for (const name of Object.keys(plain.attributes)) if (name !== 'position') plain.deleteAttribute(name)
  const geo = mergeVertices(plain, 1e-4)
  const pos = geo.getAttribute('position').array as Float32Array
  const near = neighbours(geo.getIndex()?.array ?? [], pos.length / 3)
  geo.computeBoundingBox()
  const size = geo.boundingBox?.getSize(new Vector3()) ?? new Vector3(1, 1, 1)
  for (let i = 0; i < PASSES; i++) relax(pos, near, LAMBDA)
  geo.center()
  geo.computeBoundingBox()
  const shrunk = geo.boundingBox?.getSize(new Vector3()) ?? size
  geo.scale(size.x / shrunk.x, size.y / shrunk.y, size.z / shrunk.z)
  geo.computeVertexNormals()
  geo.setAttribute('aThick', new BufferAttribute(new Float32Array(pos.length / 3).fill(0.5), 1))
  return geo
}

/**
 * La malla del corazón (ya suavizada, simplificada y centrada por
 * scripts/bake-heart.ts) con el grosor que usa el shader de gominola.
 */
export const heartGeometry = (gltf: GLTF, thick: number): BufferGeometry | null => {
  let found: Mesh | null = null
  gltf.scene.traverse((o) => {
    if (!found && (o as Mesh).isMesh) found = o as Mesh
  })
  if (!found) return null
  const geo = (found as Mesh).geometry.clone()
  geo.setAttribute('aThick', new BufferAttribute(new Float32Array(geo.getAttribute('position').count).fill(thick), 1))
  return geo
}
