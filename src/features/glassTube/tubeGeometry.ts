import { TUBE } from './tube.config'

/*
 * Tubo con la forma del monograma (viewBox 48 × 98), portado de
 * media-src/tube/tubo_cristal_blender.py: mismo eje, mismas curvas y puntas
 * redondeadas. Coordenadas three.js: Y arriba, centrado en el origen, alto TUBE.height.
 */
const SVG_HEIGHT = 98
const CENTER_X = 24
const BEND = 8.5

/** Punto del eje en unidades SVG con la normal en el plano (nx, ny). */
type AxisPoint = readonly [x: number, y: number, nx: number, ny: number]

export const axis = (radius: number, bendSteps: number): AxisPoint[] => {
  const points: AxisPoint[] = []
  const straight = (x: number, y0: number, y1: number, nx: number) => {
    const n = Math.max(2, Math.round(Math.abs(y1 - y0) / 2))
    for (let i = 0; i < n; i++) points.push([x, y0 + ((y1 - y0) * i) / n, nx, 0])
  }
  const bend = (cx: number, cy: number, flip: 1 | -1) => {
    for (let i = 0; i < bendSteps; i++) {
      const a = (Math.PI * i) / bendSteps
      points.push([cx + BEND * Math.cos(a), cy - flip * BEND * Math.sin(a), -flip * Math.cos(a), Math.sin(a)])
    }
  }
  straight(41, radius, 65.5, 1)
  bend(32.5, 65.5, -1) // curva inferior
  straight(24, 65.5, 48.5, -1)
  bend(15.5, 48.5, 1) // curva superior
  straight(7, 48.5, SVG_HEIGHT - radius, 1)
  points.push([7, SVG_HEIGHT - radius, 1, 0])
  return points
}

export interface TubeMesh {
  readonly positions: Float32Array
  readonly indices: Uint32Array
}

/** Malla cerrada del tubo de grosor `radius` (unidades SVG; el cristal mide 7). */
export const buildTube = (radius: number, opts = TUBE.mesh): TubeMesh => {
  const { sides, bendSteps, capSteps } = opts
  const top = TUBE.radius // las puntas conservan el alto del cristal aunque cambie el grosor
  type Ring = readonly [x: number, y: number, nx: number, ny: number, r: number]
  const rings: Ring[] = []
  for (let i = 1; i < capSteps; i++) {
    const a = ((Math.PI / 2) * i) / capSteps
    rings.push([41, top - radius * Math.cos(a), 1, 0, radius * Math.sin(a)])
  }
  for (const [x, y, nx, ny] of axis(top, bendSteps)) rings.push([x, y, nx, ny, radius])
  for (let i = capSteps - 1; i > 0; i--) {
    const a = ((Math.PI / 2) * i) / capSteps
    rings.push([7, SVG_HEIGHT - top + radius * Math.cos(a), 1, 0, radius * Math.sin(a)])
  }

  const k = TUBE.height / SVG_HEIGHT
  const out: number[] = []
  const push = (x: number, y: number, depth: number) =>
    out.push((x - CENTER_X) * k, (SVG_HEIGHT / 2 - y) * k, -depth * k)
  push(41, top - radius, 0) // polo superior
  for (const [x, y, nx, ny, r] of rings) {
    for (let j = 0; j < sides; j++) {
      const t = (2 * Math.PI * j) / sides
      push(x + nx * r * Math.cos(t), y + ny * r * Math.cos(t), r * Math.sin(t))
    }
  }
  push(7, SVG_HEIGHT - top + radius, 0) // polo inferior

  const idx: number[] = []
  const at = (i: number, j: number) => 1 + i * sides + (j % sides)
  const last = out.length / 3 - 1
  for (let j = 0; j < sides; j++) {
    idx.push(0, at(0, j), at(0, j + 1))
    for (let i = 0; i < rings.length - 1; i++) {
      idx.push(at(i, j), at(i + 1, j), at(i, j + 1), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1))
    }
    idx.push(last, at(rings.length - 1, j + 1), at(rings.length - 1, j))
  }
  return { positions: new Float32Array(out), indices: new Uint32Array(idx) }
}
