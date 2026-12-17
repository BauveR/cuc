import { BufferAttribute, ExtrudeGeometry, Shape, Vector3, type BufferGeometry } from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** Ancho del corazón generado (el del modelo original, para que HEARTS.scale siga valiendo). */
const WIDTH = 0.45
/** Resolución del contorno y del bisel (pocos vértices: ~1.4k). */
const CURVE = 14
const BEVEL = 6

/**
 * Contorno de corazón con los lóbulos y la punta redondeados (tipo
 * gominola, sin pico afilado), en unidades del dibujo (≈ 22 × 20).
 */
const outline = (): Shape => {
  const s = new Shape()
  s.moveTo(0, -9)
  s.bezierCurveTo(-3, -6.5, -11, -2.5, -11, 3)
  s.bezierCurveTo(-11, 7.5, -7.5, 10, -5, 10)
  s.bezierCurveTo(-2.5, 10, -0.8, 8.6, 0, 7)
  s.bezierCurveTo(0.8, 8.6, 2.5, 10, 5, 10)
  s.bezierCurveTo(7.5, 10, 11, 7.5, 11, 3)
  s.bezierCurveTo(11, -2.5, 3, -6.5, 0, -9)
  return s
}

/**
 * Corazón de gominola generado: el contorno, inflado con un bisel muy amplio
 * (cara de almohadilla, sin aristas) y normales suaves. Centrado, de
 * `WIDTH` de ancho y con el grosor que usa el shader. Sustituye al GLB:
 * más ligero (no se descarga nada, ~1.4k vértices) y más redondeado.
 */
export const createHeartGeometry = (thick: number): BufferGeometry => {
  const raw = new ExtrudeGeometry(outline(), {
    depth: 0.5,
    curveSegments: CURVE,
    bevelEnabled: true,
    bevelThickness: 4.2,
    bevelSize: 2.6,
    bevelOffset: -2.6,
    bevelSegments: BEVEL,
  })
  raw.deleteAttribute('uv')
  raw.deleteAttribute('normal')
  const geo = mergeVertices(raw, 1e-3)
  raw.dispose()
  geo.center()
  geo.computeBoundingBox()
  const size = geo.boundingBox?.getSize(new Vector3()).x ?? 1
  geo.scale(WIDTH / size, WIDTH / size, WIDTH / size)
  geo.computeVertexNormals()
  geo.setAttribute('aThick', new BufferAttribute(new Float32Array(geo.getAttribute('position').count).fill(thick), 1))
  return geo
}
