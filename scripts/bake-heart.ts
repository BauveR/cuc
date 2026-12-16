/**
 * Genera el corazón ligero del bowl desde el original (media-src, no se sube):
 * suaviza la superficie (smoothHeart: la del GLB es muy rugosa), simplifica
 * con meshoptimizer, recalcula normales y lo guarda con compresión Meshopt
 * (el cargador del sitio ya la decodifica). Solo posición, normal e índices.
 * Uso: npm run models:heart
 */
import { statSync } from 'node:fs'
import { Document, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import { BufferAttribute, BufferGeometry } from 'three'
import { smoothHeart } from '../src/features/worm/heartGeometry.ts'

const SRC = 'media-src/hearts/corazon.glb'
const OUT = 'public/models/corazon.glb'
/** Fracción de triángulos que se conserva y error máximo (relativo al tamaño). */
const RATIO = 0.2
const ERROR = 0.004

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready])
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder })

const source = await io.read(SRC)
const body = source
  .getRoot()
  .listMeshes()
  .find((m) => !/brillo/i.test(m.getName()))
const prim = body?.listPrimitives()[0]
const srcPos = prim?.getAttribute('POSITION')?.getArray()
const srcIdx = prim?.getIndices()?.getArray()
if (!srcPos || !srcIdx) throw new Error(`${SRC}: sin malla del corazón`)

const raw = new BufferGeometry()
raw.setAttribute('position', new BufferAttribute(new Float32Array(srcPos), 3))
raw.setIndex(new BufferAttribute(new Uint32Array(srcIdx), 1))
const smooth = smoothHeart(raw)
const pos = smooth.getAttribute('position').array as Float32Array
const idx = new Uint32Array(smooth.getIndex()?.array ?? [])
const target = Math.floor((idx.length * RATIO) / 3) * 3
const [kept] = MeshoptSimplifier.simplify(idx, pos, 3, target, ERROR)

// Solo los vértices usados, renumerados.
const remap = new Map<number, number>()
const outPos: number[] = []
const outIdx = Array.from(kept, (v) => {
  if (!remap.has(v)) {
    remap.set(v, remap.size)
    outPos.push(pos[v * 3] ?? 0, pos[v * 3 + 1] ?? 0, pos[v * 3 + 2] ?? 0)
  }
  return remap.get(v) ?? 0
})
const out = new BufferGeometry()
out.setAttribute('position', new BufferAttribute(new Float32Array(outPos), 3))
out.setIndex(outIdx)
out.computeVertexNormals()

const doc = new Document()
const buffer = doc.createBuffer()
const accessor = (type: 'VEC3' | 'SCALAR', array: ArrayLike<number>, Kind: typeof Float32Array | typeof Uint16Array) =>
  doc.createAccessor().setType(type).setArray(new Kind(array)).setBuffer(buffer)
const primitive = doc
  .createPrimitive()
  .setAttribute('POSITION', accessor('VEC3', out.getAttribute('position').array, Float32Array))
  .setAttribute('NORMAL', accessor('VEC3', out.getAttribute('normal').array, Float32Array))
  .setIndices(accessor('SCALAR', outIdx, Uint16Array))
doc.createScene().addChild(doc.createNode('Corazon').setMesh(doc.createMesh('Corazon').addPrimitive(primitive)))
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER })
await io.write(OUT, doc)

const kb = (f: string) => (statSync(f).size / 1024).toFixed(0)
console.log(`❤️  ${OUT}: ${remap.size} vértices, ${outIdx.length / 3} triángulos (antes ${srcIdx.length / 3}) · ${kb(SRC)} kB → ${kb(OUT)} kB`)
