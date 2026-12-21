import { WIRE } from './wire.config'

/**
 * Geometría de líneas como arrays planos de posiciones [x,y,z, x,y,z, …]
 * (un segmento = 6 números), listos para un BufferAttribute de LineSegments.
 * Funciones puras y deterministas (semilla fija): testeables sin WebGL.
 */

/** PRNG determinista (mulberry32): misma escena en cada carga y en los tests. */
export const seeded = (seed: number): (() => number) => {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Líneas del suelo (y = 0), paralelas a z y centradas en x = 0. */
export const trackSegments = ({ lines, spacing, from, to } = WIRE.track): number[] => {
  const half = (lines - 1) / 2
  return Array.from({ length: lines }, (_, i) => {
    const x = (i - half) * spacing
    return [x, 0, from, x, 0, to]
  }).flat()
}

/** Trazos cortos paralelos a z, repartidos en un anillo alrededor del eje. */
export const streakSegments = ({ count, radius, length, from, to, seed } = WIRE.streaks): number[] => {
  const rand = seeded(seed)
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t
  const out: number[] = []
  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2
    const r = lerp(radius[0], radius[1], rand())
    const x = Math.cos(angle) * r
    // Solo por encima del suelo: el anillo se aplasta hacia arriba.
    const y = WIRE.camera.y + Math.abs(Math.sin(angle)) * r * 0.6
    const z = lerp(from, to, rand())
    const len = lerp(length[0], length[1], rand())
    out.push(x, y, z, x, y, z - len)
  }
  return out
}

/** Posición z de la cámara para un progreso de scroll 0..1. */
export const cameraZ = (progress: number, { from, to } = WIRE.travel): number => {
  const p = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0))
  return from + (to - from) * p
}
