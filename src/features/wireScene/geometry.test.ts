import { describe, expect, it } from 'vitest'
import { cameraZ, seeded, sphereSegments, streakSegments, trackSegments } from './geometry'
import { WIRE } from './wire.config'

/** Segmentos de 6 números → [[x1,y1,z1],[x2,y2,z2]]. */
const segments = (flat: number[]) =>
  Array.from({ length: flat.length / 6 }, (_, i) => [flat.slice(i * 6, i * 6 + 3), flat.slice(i * 6 + 3, i * 6 + 6)])

describe('geometría de la escena de líneas', () => {
  it('PRNG determinista: misma semilla, misma secuencia', () => {
    const [a, b] = [seeded(7), seeded(7)]
    const seq = Array.from({ length: 5 }, () => a())
    expect(Array.from({ length: 5 }, () => b())).toEqual(seq)
    for (const n of seq) {
      expect(n).toBeGreaterThanOrEqual(0)
      expect(n).toBeLessThan(1)
    }
  })

  it('pista: líneas en el suelo, paralelas a z, simétricas respecto al eje', () => {
    const segs = segments(trackSegments())
    expect(segs).toHaveLength(WIRE.track.lines)
    for (const [a, b] of segs) {
      expect(a?.[1]).toBe(0)
      expect(b?.[1]).toBe(0)
      expect(a?.[0]).toBe(b?.[0]) // paralela a z
    }
    const xs = segs.map(([a]) => a?.[0] ?? 0)
    expect(xs.reduce((s, x) => s + x, 0)).toBeCloseTo(0)
  })

  it('destellos: cantidad, por encima del suelo, paralelos a z y dentro del recorrido', () => {
    const segs = segments(streakSegments())
    expect(segs).toHaveLength(WIRE.streaks.count)
    for (const [a, b] of segs) {
      expect(a?.[1]).toBeGreaterThanOrEqual(WIRE.camera.y)
      expect(a?.[0]).toBe(b?.[0])
      expect((a?.[2] ?? 0) - (b?.[2] ?? 0)).toBeGreaterThanOrEqual(WIRE.streaks.length[0])
      expect(a?.[2]).toBeLessThanOrEqual(WIRE.streaks.from)
    }
    expect(streakSegments()).toEqual(streakSegments()) // determinista
  })

  it('la cámara recorre de inicio a fin con el progreso y lo acota', () => {
    expect(cameraZ(0)).toBe(WIRE.travel.from)
    expect(cameraZ(1)).toBe(WIRE.travel.to)
    expect(cameraZ(0.5)).toBeCloseTo((WIRE.travel.from + WIRE.travel.to) / 2)
    expect(cameraZ(-3)).toBe(WIRE.travel.from)
    expect(cameraZ(9)).toBe(WIRE.travel.to)
    expect(cameraZ(Number.NaN)).toBe(WIRE.travel.from)
  })

  it('esferas de tamaños y alturas variados, sobre el suelo y dentro del recorrido', () => {
    const radii = WIRE.spheres.map(([, , r]) => r)
    expect(Math.max(...radii) / Math.min(...radii)).toBeGreaterThanOrEqual(5)
    expect(new Set(WIRE.spheres.map(([, , , lift]) => lift)).size).toBeGreaterThanOrEqual(8)
    for (const [x, z, r, lift] of WIRE.spheres) {
      expect(r).toBeGreaterThan(0)
      expect(lift).toBeGreaterThanOrEqual(0)
      // La cámara avanza por x = 0 a la altura camera.y: no atraviesa ninguna esfera.
      expect(Math.hypot(x, r + lift - WIRE.camera.y)).toBeGreaterThan(r + 0.3)
      expect(z).toBeLessThan(WIRE.travel.from)
      expect(z).toBeGreaterThan(WIRE.track.to)
    }
  })

  it('esferas repartidas a lo largo del túnel, sin amontonarse al principio', () => {
    const zs = WIRE.spheres.map(([, z]) => z).sort((a, b) => b - a)
    const gaps = zs.slice(1).map((z, i) => (zs[i] ?? z) - z)
    expect(Math.max(...gaps) / Math.min(...gaps)).toBeLessThanOrEqual(1.5)
    // Cubren también lo que se ve al final: hasta casi la niebla desde el último punto.
    expect(Math.min(...zs)).toBeLessThan(WIRE.travel.to - WIRE.fog.far * 0.75)
  })

  it('esfera unitaria: todos los puntos a radio 1, con meridianos y paralelos completos', () => {
    const { meridians, parallels, steps } = WIRE.sphere
    const segs = segments(sphereSegments())
    expect(segs).toHaveLength((meridians + parallels) * steps)
    for (const point of segs.flat()) expect(Math.hypot(...(point as [number, number, number]))).toBeCloseTo(1, 6)
  })
})
